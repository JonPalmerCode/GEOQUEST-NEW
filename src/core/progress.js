// The Knowledge economy — one system reused by every country. A country's
// data declares how much Knowledge is needed to trigger its battle and to
// cross its border; this tracks what's been earned and exposes whether
// each gate is currently affordable. It also enforces the standing rule:
// a country's total obtainable Knowledge must always exceed what's needed
// to both fight and leave, so a player can never lock themselves out.

export class CountryProgress {
  constructor(countryData) {
    this.data = countryData;
    this.knowledge = 0;
    this.landmarksAnswered = new Set();
    this.crossed = false; // persists independently of current Knowledge — this is what other countries check to unlock
    this.flags = {}; // free-form per-country state, e.g. { industrial: true } for England's era transition
    this._validateEnoughKnowledgeExists();
  }

  _validateEnoughKnowledgeExists() {
    const totalAvailable = (this.data.landmarks ?? [this.data.landmark])
      .filter(Boolean)
      .reduce((sum, l) => sum + (l.quiz?.reward ?? l.reward ?? 0), 0);
    const required = (this.data.knowledgeToBattle ?? 0) + (this.data.knowledgeToCrossBorder ?? 0);
    if (totalAvailable < required) {
      // Fails loudly during development rather than silently shipping a
      // country a player could get stuck in.
      console.warn(
        `[GeoQuest] ${this.data.name}: total obtainable Knowledge (${totalAvailable}) is less than what's needed to battle + cross the border (${required}). This country can soft-lock a player — increase rewards or lower costs.`
      );
    }
  }

  answerLandmark(landmarkId, reward) {
    if (this.landmarksAnswered.has(landmarkId)) return false; // already claimed
    this.landmarksAnswered.add(landmarkId);
    this.knowledge += reward;
    return true;
  }

  get totalLandmarks() {
    return (this.data.landmarks ?? [this.data.landmark]).filter(Boolean).length;
  }

  get discoveredCount() {
    return this.landmarksAnswered.size;
  }

  get progressFraction() {
    const threshold = this.data.knowledgeToBattle ?? this.data.knowledgeToCrossBorder ?? 1;
    return Math.min(1, this.knowledge / threshold);
  }

  canTriggerBattle() {
    return this.knowledge >= (this.data.knowledgeToBattle ?? Infinity);
  }

  canCrossBorder() {
    return this.knowledge >= (this.data.knowledgeToCrossBorder ?? Infinity);
  }

  spendOnBattle() {
    if (!this.canTriggerBattle()) return false;
    this.knowledge -= this.data.knowledgeToBattle;
    return true;
  }

  spendOnBorderCrossing() {
    if (!this.canCrossBorder()) return false;
    this.knowledge -= this.data.knowledgeToCrossBorder;
    this.crossed = true;
    return true;
  }

  toJSON() {
    return { knowledge: this.knowledge, landmarksAnswered: [...this.landmarksAnswered], crossed: this.crossed, flags: this.flags };
  }

  static fromJSON(countryData, json) {
    const p = new CountryProgress(countryData);
    if (json) {
      p.knowledge = json.knowledge ?? 0;
      p.landmarksAnswered = new Set(json.landmarksAnswered ?? []);
      p.crossed = json.crossed ?? false;
      p.flags = json.flags ?? {};
    }
    return p;
  }
}
