'use strict';

// Each preference has its own key so adding or updating one leaves the others intact.
const reportSettings = {
  get(key) {
    const value = localStorage.getItem(`finsum.report.${key}`);
    return value === null ? null : JSON.parse(value);
  },
  set(key, value) {
    localStorage.setItem(`finsum.report.${key}`, JSON.stringify(value));
  }
};
