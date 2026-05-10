const accountLimitData = [
  {
    id: "lvl1",
    Tier: 1,
    dailyLimit: 50000,
    maxBalance: 300000,
    requirements: ["Verify BVN or Verify NIN"],
  },
  {
    id: "lvl2",
    Tier: 2,
    dailyLimit: 100000,
    maxBalance: 500000,
    requirements: ["Verify BVN", "Verify NIN (if not done in Tier 1)"],
  },
  {
    id: "lvl3",
    Tier: 3,
    dailyLimit: null,
    maxBalance: null,
    requirements: [
      "Face recognition (selfie)",
      "Proof of address",
      "NIN with photo",
    ],
  },
];

export default accountLimitData;
