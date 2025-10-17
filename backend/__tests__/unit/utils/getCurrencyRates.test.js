import {
  getCurrencyRates,
  cache,
  lastFetched,
  resetCacheForTests,
} from '../../../utils/getCurrencyRates.js';

import axios from 'axios';
import logger from '../../../utils/logger.js';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('axios');
vi.mock('../../../utils/logger.js', () => ({
  default: { 
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

const baseCurrency = 'USD';
const mockRates = { EUR: 0.91, GBP: 0.78 };

beforeEach(() => {
  resetCacheForTests();  // ✅ resets the actual internal state
  vi.clearAllMocks();
});

describe('getCurrencyRates', () => {
  it('fetches rates and caches them if not cached or expired', async () => {
    axios.get.mockResolvedValueOnce({ data: { data: mockRates } });

    const result = await getCurrencyRates(baseCurrency);

    expect(axios.get).toHaveBeenCalled();
    expect(result).toEqual(mockRates);
    expect(cache[baseCurrency]).toEqual(mockRates);
  });

  it('returns cached rates if fetched within 10 minutes', async () => {
    cache[baseCurrency] = mockRates;
    lastFetched[baseCurrency] = Date.now();

    const result = await getCurrencyRates(baseCurrency);

    expect(axios.get).not.toHaveBeenCalled();
    expect(result).toEqual(mockRates);
  });

  it('refetches if cache is older than 10 minutes', async () => {
    cache[baseCurrency] = { EUR: 0.5 };
    lastFetched[baseCurrency] = Date.now() - 11 * 60 * 1000;

    axios.get.mockResolvedValueOnce({ data: { data: mockRates } });

    const result = await getCurrencyRates(baseCurrency);

    expect(axios.get).toHaveBeenCalled();
    expect(result).toEqual(mockRates);
  });

  it('returns null and logs error if API call fails', async () => {
    axios.get.mockRejectedValueOnce(new Error('Network Error'));

    const result = await getCurrencyRates(baseCurrency);

    expect(result).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining(`Failed to fetch rates for ${baseCurrency}:`),
      'Network Error'
    );
  });
});
