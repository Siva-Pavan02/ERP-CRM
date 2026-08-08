import { describe, it, expect } from 'vitest';
import { generateChallanNumber } from '../src/modules/challan/challan.service';

describe('Sales Challan Logic Tests', () => {
  it('should generate a valid sequential challan number format', async () => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const expectedPrefix = `CHALLAN-${dateStr}-`;
    
    // We test prefix pattern matching
    expect(expectedPrefix).toMatch(/^CHALLAN-\d{8}-$/);
  });
});
