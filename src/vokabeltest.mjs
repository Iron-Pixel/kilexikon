export const STORAGE_KEY = 'kilexikon-vokabeltest-v1';

export function makeStages(cards, stageCount) {
  const count = Math.min(cards.length, Math.max(1, stageCount));
  const size = Math.floor(cards.length / count);
  const larger = cards.length % count;
  let start = 0;
  return Array.from({ length: count }, (_, index) => {
    const end = start + size + Number(index >= count - larger);
    const stage = cards.slice(start, end);
    start = end;
    return stage;
  });
}

function validRating(value) {
  return value === 'known' || value === 'review';
}

function coerceResults(raw, cards) {
  return Object.fromEntries(cards.flatMap(({ id }) =>
    raw && Object.hasOwn(raw, id) && validRating(raw[id]) ? [[id, raw[id]]] : []));
}

export function readProgress(value, decks) {
  const object = value?.version === 1 ? value : null;
  const allCards = decks.flatMap(deck => deck.cards);
  const progress = Object.fromEntries(decks.map(deck => {
    const source = object?.decks?.[deck.id];
    const byId = new Map(deck.cards.map(card => [card.id, card]));
    const retained = Array.isArray(source?.order) ? source.order.filter(id => byId.has(id)) : [];
    const order = [...new Set([...retained, ...byId.keys()])];
    const stageCount = Math.min(order.length, deck.stages);
    const stage = Number.isInteger(source?.stage) ? Math.min(stageCount - 1, Math.max(0, source.stage)) : 0;
    const results = coerceResults(source?.results, deck.cards);
    const revisit = source?.review?.revisit === true;
    const remaining = Array.isArray(source?.review?.remaining)
      ? [...new Set(source.review.remaining.filter(id => byId.has(id) && (revisit || results[id] === 'review')))] : [];
    const total = Number.isInteger(source?.review?.total) ? source.review.total : remaining.length;
    return [deck.id, {
      order, stage, results, reviewAfter: byId.has(source?.reviewAfter) ? source.reviewAfter : null,
      review: remaining.length ? {
        remaining, revisit, total: Math.min(order.length, Math.max(total, remaining.length)),
      } : null,
    }];
  }));
  return {
    version: 1,
    lastDeck: decks.some(deck => deck.id === object?.lastDeck) ? object.lastDeck : decks[0].id,
    learn: object?.learn === true,
    knowledge: coerceResults(object?.knowledge, allCards),
    decks: progress,
  };
}

export function createSpeaker(synthesis, Utterance, onChange, onError) {
  let generation = 0;
  const available = !!(synthesis && Utterance);
  function stop() {
    generation += 1;
    if (available) synthesis.cancel();
    onChange(false);
  }
  function speak(text, language) {
    if (!available) return;
    stop();
    const current = generation;
    const voice = new Utterance(text);
    voice.lang = language;
    voice.rate = .93;
    voice.onend = () => {
      if (current === generation) onChange(false);
    };
    voice.onerror = (event) => {
      if (current !== generation) return;
      onChange(false);
      if (event.error !== 'canceled' && event.error !== 'interrupted') onError();
    };
    onChange(true);
    try {
      synthesis.speak(voice);
    } catch {
      onChange(false);
      onError();
    }
  }
  return { available, speak, stop };
}

export function mountTrainer(document, window, decks) {
  const get = id => document.getElementById('vt-' + id);
  const selector = get('deck');
  const storageNote = get('storage');
  const audioNote = get('audio-note');
  const learn = get('learn');
  const autoAudio = get('auto');
  const begin = get('begin');
  const deckById = new Map(decks.map(deck => [deck.id, deck]));
  const validCards = new Map(decks.map(deck => [deck.id, new Map(deck.cards.map(card => [card.id, card]))]));
  const speaker = createSpeaker(window.speechSynthesis, window.SpeechSynthesisUtterance,
    speaking => { get('stop').disabled = !speaking; },
    () => {
      audioNote.textContent = 'Die Sprachausgabe war nicht möglich. Du kannst mit dem Text weiterüben.';
      audioNote.hidden = false;
    });

  function storageUnavailable() {
    storageNote.textContent = 'Der Browser speichert hier keinen Fortschritt dauerhaft. Lass diese Seite geöffnet, wenn du später weiterüben willst.';
  }

  let stored = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    storageUnavailable();
  }
  let state = readProgress(stored, decks);
  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      storageUnavailable();
    }
  }
  if (!speaker.available) {
    autoAudio.disabled = true;
    get('speak-term').disabled = true;
    get('speak-answer').disabled = true;
    audioNote.textContent = 'Dieser Browser stellt keine Sprachausgabe bereit. Du kannst alle Karten lesen.';
    audioNote.hidden = false;
  }
  get('stop').disabled = true;
  const requested = new URLSearchParams(window.location.search).get('stapel');
  let active = deckById.has(requested) ? requested : state.lastDeck;
  let started = false;
  let revealed = state.learn;
  selector.value = active;
  learn.checked = state.learn;

  function context() {
    const deck = deckById.get(active);
    const progress = state.decks[active];
    const cards = validCards.get(active);
    const stages = makeStages(progress.order.map(id => cards.get(id)), deck.stages);
    const stage = stages[progress.stage];
    const reviewing = !!progress.review?.remaining.length;
    const card = reviewing ? cards.get(progress.review.remaining[0]) : stage.find(({ id }) => !progress.results[id]);
    return { deck, progress, stages, stage, reviewing, card };
  }

  function showAnswer(card, visible) {
    get('answer').hidden = !visible;
    const reveal = get('reveal');
    reveal.hidden = visible;
    reveal.setAttribute('aria-expanded', String(visible));
    const article = get('article');
    article.hidden = !visible || !card?.url;
    if (article.hidden) article.removeAttribute('href');
    else article.href = card.url;
  }

  function paint({ focus = false, audio = false } = {}) {
    const { deck, progress, stages, stage, reviewing, card } = context();
    const total = Object.keys(progress.results).length;
    begin.textContent = total || reviewing ? 'Weiterlernen' : 'Etappe starten';
    begin.disabled = false;
    get('start').hidden = started;
    get('session').hidden = !started;
    if (!started) return;

    const done = stage.filter(({ id }) => progress.results[id]).length;
    const length = reviewing ? progress.review.total : stage.length;
    const count = reviewing ? length - progress.review.remaining.length : done;
    get('position').textContent = reviewing
      ? 'Wiederholung · Karte ' + (count + 1) + ' von ' + length
      : 'Etappe ' + (progress.stage + 1) + ' von ' + stages.length + ' · ' + (card ? 'Karte ' + (done + 1) + ' von ' + length : done + ' von ' + length + ' bearbeitet');
    get('total').textContent = total + ' von ' + deck.cards.length + ' Begriffen bearbeitet';
    get('progress').max = length;
    get('progress').value = count;
    get('summary').hidden = !!card;
    get('card').hidden = !card;
    if (!card) {
      const known = stage.filter(({ id }) => progress.results[id] === 'known').length;
      const last = progress.stage === stages.length - 1;
      const heading = get('summary-title');
      heading.textContent = last ? 'Letzte Etappe abgeschlossen' : 'Etappe abgeschlossen';
      const unsure = deck.cards.filter(({ id }) => progress.results[id] === 'review').length;
      get('summary-text').textContent = 'In dieser Etappe: ' + known + ' gewusst, ' + (stage.length - known) + ' noch üben.'
        + (last ? ' In der ganzen Liste: ' + unsure + ' noch üben.' : '');
      get('next').hidden = last;
      get('repeat').hidden = last ? !unsure : known === stage.length;
      const again = get('again-stage');
      get('again-panel').hidden = !last;
      if (last && again.dataset.deck !== active) {
        again.replaceChildren(...stages.map((cards, index) => {
          const option = document.createElement('option');
          option.value = String(index);
          option.textContent = 'Etappe ' + (index + 1) + ' · ' + cards.length + ' Karten';
          return option;
        }));
        again.dataset.deck = active;
      }
      if (focus) heading.focus();
      return;
    }
    const term = get('term');
    term.textContent = card.term;
    term.lang = card.language;
    get('known').hidden = reviewing || !!progress.results[card.id] || state.knowledge[card.id] !== 'known';
    get('explanation').textContent = revealed ? card.explanation : '';
    showAnswer(card, revealed);
    if (focus) term.focus();
    if (audio && autoAudio.checked) speaker.speak(card.term, card.language);
  }

  function advance() {
    speaker.stop();
    revealed = state.learn;
    save();
    paint({ focus: true, audio: true });
  }
  function rate(rating) {
    const { progress, card, reviewing } = context();
    if (!started || !card || !revealed) return;
    progress.results[card.id] = rating;
    state.knowledge[card.id] = rating;
    if (reviewing) {
      progress.review.remaining.shift();
      if (!progress.review.remaining.length) progress.review = null;
    }
    advance();
  }

  get('reveal').addEventListener('click', () => {
    speaker.stop();
    revealed = true;
    paint();
    get('explanation').focus();
  });
  get('speak-term').addEventListener('click', () => {
    const { card } = context();
    if (started && card) speaker.speak(card.term, card.language);
  });
  get('speak-answer').addEventListener('click', () => {
    const { card } = context();
    if (started && card && revealed) speaker.speak(card.explanation, 'de-DE');
  });
  get('stop').addEventListener('click', () => {
    speaker.stop();
    if (!get('answer').hidden) get('speak-answer').focus();
    else get('speak-term').focus();
  });
  get('known-button').addEventListener('click', () => rate('known'));
  get('review-button').addEventListener('click', () => rate('review'));
  get('next').addEventListener('click', () => {
    const { card, progress, stages } = context();
    if (!card && progress.stage + 1 < stages.length) {
      progress.stage += 1;
      advance();
    }
  });
  get('repeat').addEventListener('click', () => {
    const { deck, card, progress, stages, stage } = context();
    if (card) return;
    const source = progress.stage === stages.length - 1 ? deck.cards : stage;
    const offset = source.findIndex(({ id }) => id === progress.reviewAfter) + 1;
    const ordered = [...source.slice(offset), ...source.slice(0, offset)];
    const remaining = ordered.filter(({ id }) => progress.results[id] === 'review').slice(0, 30).map(({ id }) => id);
    if (remaining.length) {
      progress.reviewAfter = remaining.at(-1);
      progress.review = { remaining, total: remaining.length, revisit: false };
      advance();
    }
  });
  get('again').addEventListener('click', () => {
    const { card, progress, stages } = context();
    if (card || progress.stage !== stages.length - 1) return;
    const stage = stages[Number(get('again-stage').value)];
    if (stage?.length) {
      progress.review = { remaining: stage.map(({ id }) => id), total: stage.length, revisit: true };
      advance();
    }
  });
  selector.addEventListener('change', () => {
    if (!deckById.has(selector.value)) return;
    speaker.stop();
    active = selector.value;
    if (window.history?.replaceState && window.location.href) {
      const url = new URL(window.location.href);
      url.searchParams.set('stapel', active);
      window.history.replaceState(window.history.state, '', url.href);
    }
    state.lastDeck = active;
    revealed = state.learn;
    save();
    paint();
    if (started && autoAudio.checked) {
      const { card } = context();
      if (card) speaker.speak(card.term, card.language);
    }
  });
  learn.addEventListener('change', () => {
    speaker.stop();
    state.learn = learn.checked;
    revealed = state.learn;
    save();
    paint();
  });
  autoAudio.addEventListener('change', () => {
    speaker.stop();
    const { card } = context();
    if (autoAudio.checked && started && card) speaker.speak(card.term, card.language);
  });
  begin.addEventListener('click', () => {
    started = true;
    state.lastDeck = active;
    advance();
  });
  window.addEventListener('pagehide', speaker.stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) speaker.stop();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') speaker.stop();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      state = readProgress(JSON.parse(event.newValue), decks);
      speaker.stop();
      learn.checked = state.learn;
      revealed = state.learn;
      paint();
    } catch {
      storageUnavailable();
    }
  });
  paint();
}
