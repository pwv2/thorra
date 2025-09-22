export type Pool = {
  id: string;
  pair: string;
  apr: number;
  tvl: number; // USD
  yourShare: number; // %
};

export const mockPools: Pool[] = [
  { id: "1", pair: "VET / XXX", apr: 12.4, tvl: 1_254_321, yourShare: 0.0 },
  { id: "2", pair: "VET / YYY", apr: 18.9, tvl: 823_112, yourShare: 0.15 },
  { id: "3", pair: "VVUSD / VET", apr: 8.2, tvl: 2_432_001, yourShare: 0.0 },
];

export const getPoolById = (id: string) => mockPools.find((p) => p.id === id);
