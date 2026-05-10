import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

// Horizontal (width-based) — assuming screen width ~360px
const pH = {
  pH2: wp("0.56%"), // ~2px
  pH4: wp("1.11%"), // ~4px
  pH5: wp("1.39%"),
  pH6: wp("1.67%"), // ~6px
  pH8: wp("2.22%"), // ~8px
  pH10: wp("2.78%"), // ~10px
  pH12: wp("3.33%"), // ~12px
  pH14: wp("3.89%"), // ~14px
  pH16: wp("4.44%"), // ~16px
  pH18: wp("5%"), // ~18px
  pH20: wp("5.56%"), // ~20px
  pH24: wp("6.67%"), // ~24px
  pH28: wp("7.78%"), // ~28px
  pH32: wp("8.89%"), // ~32px
  pH36: wp("10%"), // ~36px
  pH40: wp("11.11%"), // ~40px
  pH48: wp("13.33%"), // ~48px
  pH60: wp("16.67%"), // ~60px
  pH80: wp("22.22%"), // ~80px
  pH100: wp("27.78%"), // ~100px
};

// Vertical (height-based) — assuming screen height ~780px
const pV = {
  pV2: hp("0.26%"), // ~2px
  pV4: hp("0.52%"), // ~4px
  pV6: hp("0.78%"), // ~6px
  pV8: hp("1.04%"), // ~8px
  pV10: hp("1.3%"), // ~10px
  pV12: hp("1.56%"), // ~12px
  pV14: hp("1.82%"), // ~14px
  pV16: hp("2.08%"), // ~16px
  pV18: hp("2.34%"), // ~18px
  pV20: hp("2.6%"), // ~20px
  pV24: hp("3.13%"), // ~24px
  pV28: hp("3.65%"), // ~28px
  pV32: hp("4.17%"), // ~32px
  pV36: hp("4.69%"), // ~36px
  pV40: hp("5.21%"), // ~40px
  pV48: hp("6.25%"), // ~48px
  pV60: hp("7.81%"), // ~60px
  pV80: hp("10.42%"), // ~80px
  pV100: hp("13.02%"), // ~100px
  pV168: hp("20%"),
};

// Margin/Spacing shorthand
const mH = pH;
const mV = pV;

// Combined export
export const spacing = {
  ...pH,
  ...pV,
  ...mH,
  ...mV,
};
