// OTOMATİK ÜRETİLİR — scripts/build-vo.ts. Elle düzenleme.
export const VO_TIMING: Record<string, { duration: number; starts: number[]; durs: number[] }> = {
  "S01_alarm": {
    "duration": 18.5,
    "starts": [
      1.5,
      5.93
    ],
    "durs": [
      4.08,
      10.61
    ]
  },
  "S02_status": {
    "duration": 17,
    "starts": [
      0.5
    ],
    "durs": [
      14.76
    ]
  },
  "S03_premise": {
    "duration": 15,
    "starts": [
      0.5,
      10.5
    ],
    "durs": [
      8.28,
      2.85
    ]
  },
  "S04_bunker": {
    "duration": 24,
    "starts": [
      0.5,
      18.5
    ],
    "durs": [
      13.85,
      3.83
    ]
  },
  "S05_rules": {
    "duration": 12.5,
    "starts": [
      0.5
    ],
    "durs": [
      10.08
    ]
  },
  "S06_selin_intro": {
    "duration": 21.5,
    "starts": [
      0.5,
      6.34
    ],
    "durs": [
      5.49,
      13.08
    ]
  },
  "S07_selin_scan": {
    "duration": 26,
    "starts": [
      0.3,
      2.5,
      22.5
    ],
    "durs": [
      1.75,
      18.44,
      1.67
    ]
  },
  "S08_selin_file": {
    "duration": 14,
    "starts": [
      0.5
    ],
    "durs": [
      11.65
    ]
  },
  "S09_murat_intro": {
    "duration": 20.5,
    "starts": [
      0.5,
      11.71
    ],
    "durs": [
      9.21,
      6.97
    ]
  },
  "S10_murat_scan": {
    "duration": 23.5,
    "starts": [
      0.5,
      19.3
    ],
    "durs": [
      16.8,
      2.28
    ]
  },
  "S11_murat_file": {
    "duration": 19.5,
    "starts": [
      1,
      11
    ],
    "durs": [
      8.13,
      6.67
    ]
  },
  "S12_tarik_intro": {
    "duration": 25,
    "starts": [
      0.5,
      16.74
    ],
    "durs": [
      14.24,
      6.19
    ]
  },
  "S13_tarik_scan": {
    "duration": 24,
    "starts": [
      0.5,
      19.74,
      20.81
    ],
    "durs": [
      17.24,
      0.72,
      1.14
    ]
  },
  "S14_tarik_signal": {
    "duration": 19.5,
    "starts": [
      0.5,
      9.5
    ],
    "durs": [
      7.25,
      7.97
    ]
  },
  "S15_hakan_intro": {
    "duration": 24,
    "starts": [
      0.5,
      16.48
    ],
    "durs": [
      13.98,
      5.49
    ]
  },
  "S16_hakan_scan": {
    "duration": 19.5,
    "starts": [
      0.5,
      14.05
    ],
    "durs": [
      11.55,
      3.75
    ]
  },
  "S17_hakan_file": {
    "duration": 18,
    "starts": [
      1,
      11
    ],
    "durs": [
      8.8,
      5.33
    ]
  },
  "S18_zeynep_intro": {
    "duration": 18.5,
    "starts": [
      0.5,
      9.16
    ],
    "durs": [
      6.66,
      7.37
    ]
  },
  "S19_zeynep_scan": {
    "duration": 18.5,
    "starts": [
      0.5,
      12.87
    ],
    "durs": [
      10.37,
      3.96
    ]
  },
  "S20_zeynep_behavior": {
    "duration": 12,
    "starts": [
      0.5
    ],
    "durs": [
      9.63
    ]
  },
  "S21_pressure": {
    "duration": 20,
    "starts": [
      0.5,
      3.5,
      4.2,
      5.1,
      6,
      7.7
    ],
    "durs": [
      2.73,
      1.06,
      1.88,
      1.56,
      1.04,
      10.45
    ]
  },
  "S22_decision": {
    "duration": 12,
    "starts": [
      1
    ],
    "durs": [
      3.55
    ]
  },
  "S23_wrong_intro": {
    "duration": 6.5,
    "starts": [
      0.5
    ],
    "durs": [
      4.17
    ]
  },
  "S24_wrong_selin": {
    "duration": 30,
    "starts": [
      0.5,
      24.5
    ],
    "durs": [
      17.48,
      3.89
    ]
  },
  "S25_wrong_tarik": {
    "duration": 30,
    "starts": [
      0.5,
      26
    ],
    "durs": [
      18.52,
      2.13
    ]
  },
  "S26_wrong_hakan": {
    "duration": 21.5,
    "starts": [
      0.5
    ],
    "durs": [
      19.15
    ]
  },
  "S27_correct_reveal": {
    "duration": 22,
    "starts": [
      0.5
    ],
    "durs": [
      18.75
    ]
  },
  "S28_seal": {
    "duration": 16,
    "starts": [
      2,
      9.01
    ],
    "durs": [
      6.66,
      5.12
    ]
  },
  "S29_day1_murat": {
    "duration": 18.5,
    "starts": [
      0.5,
      10.5
    ],
    "durs": [
      8.24,
      6.29
    ]
  },
  "S30_day2_zeynep": {
    "duration": 22.5,
    "starts": [
      0.5,
      8
    ],
    "durs": [
      6.9,
      12.67
    ]
  },
  "S31_false_calm": {
    "duration": 9,
    "starts": [
      0.5
    ],
    "durs": [
      6.53
    ]
  },
  "S32_day3_b2": {
    "duration": 19,
    "starts": [
      0.5,
      11
    ],
    "durs": [
      8.82,
      3.4
    ]
  },
  "S33_radio_scream": {
    "duration": 20.5,
    "starts": [
      0.5,
      14.41
    ],
    "durs": [
      13.56,
      4.44
    ]
  },
  "S34_camb2_reveal": {
    "duration": 23.5,
    "starts": [
      0.3,
      3.27,
      19.5
    ],
    "durs": [
      2.62,
      12.51,
      2.19
    ]
  },
  "S35_177days": {
    "duration": 11.5,
    "starts": [
      0.5
    ],
    "durs": [
      9.32
    ]
  },
  "S36_endcard": {
    "duration": 12,
    "starts": [
      1.5,
      4
    ],
    "durs": [
      1.34,
      4.68
    ]
  }
};
