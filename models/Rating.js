/**
 * Rating model — matches Rating contract (docs/class_diagram.puml).
 * Used by SS6 Ratings & Reviews.
 */

/**
 * Rating entity: requester rates service after completion.
 */
export class Rating {
  /**
   * @param {Object} data - Plain object.
   */
  constructor(data = {}) {
    this.ratingId = data.ratingId ?? 0;
    this.userId = data.userId ?? 0;
    this.raterAddress = data.raterAddress ?? '';
    this.serviceId = data.serviceId ?? 0;
    this.requestId = data.requestId;
    this.rating = data.rating ?? 0;
    this.comment = data.comment ?? '';
    this.createdAt = data.createdAt;
  }

  /**
   * Create Rating from contract struct (RatingData: ratingId, rater, serviceId, requestId, rating, comment, createdAt).
   * @param {Object} raw
   * @returns {Rating}
   */
  static fromContract(raw) {
    const toNum = (v) => (v != null && typeof v.toNumber === 'function' ? v.toNumber() : Number(v ?? 0));
    return new Rating({
      ratingId: toNum(raw.ratingId),
      userId: 0,
      raterAddress: raw.rater ?? '',
      serviceId: toNum(raw.serviceId),
      requestId: raw.requestId != null ? toNum(raw.requestId) : undefined,
      rating: toNum(raw.rating),
      comment: raw.comment ?? '',
      createdAt: raw.createdAt != null ? toNum(raw.createdAt) : undefined,
    });
  }

  /**
   * Create Rating from JSON.
   * @param {Object} json
   * @returns {Rating}
   */
  static fromJson(json) {
    return new Rating(json ?? {});
  }

  /**
   * Plain object for JSON.stringify / state.
   * @returns {Object}
   */
  toJson() {
    return {
      ratingId: this.ratingId,
      userId: this.userId,
      raterAddress: this.raterAddress,
      serviceId: this.serviceId,
      requestId: this.requestId,
      rating: this.rating,
      comment: this.comment,
      createdAt: this.createdAt,
    };
  }

  /**
   * Empty rating for submit form.
   * @returns {Rating}
   */
  static createEmpty() {
    return new Rating({
      serviceId: 0,
      requestId: undefined,
      rating: 0,
      comment: '',
    });
  }

  /** @returns {boolean} */
  hasComment() {
    return Boolean(this.comment?.trim());
  }
}
