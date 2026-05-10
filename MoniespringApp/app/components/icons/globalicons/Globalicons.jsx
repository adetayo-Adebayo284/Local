import React from "react";
import { Svg, Path, Defs, Mask, G, ClipPath } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";
import { Colors } from "../../../constants/Colors";

/* NOTIFICATION BELL */

export function BellIcon({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1"
        stroke={theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.4}
      />
    </Svg>
  );
}

/* LEFT ARROW FOR BACK */

export function LeftAr({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        fill="none"
        stroke={theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
        d="m15 5l-6 7l6 7"
      />
    </Svg>
  );
}

/* LEFT ARROW FOR SCREEN */

export function HeaderBackIc({ size = 24, color, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M20 12H4M4 12l6-6M4 12l6 6"
        stroke={color || theme.text}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/*GLOBAL AVATAR  */
export default function GlobalAvatarIc({ size = 24, color, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        fill={theme.text}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 1.25a4.75 4.75 0 1 0 0 9.5a4.75 4.75 0 0 0 0-9.5M8.75 6a3.25 3.25 0 1 1 6.5 0a3.25 3.25 0 0 1-6.5 0M12 12.25c-2.04 0-3.922.47-5.322 1.27C5.3 14.308 4.25 15.51 4.25 17s1.05 2.692 2.428 3.48c1.4.8 3.283 1.27 5.322 1.27s3.922-.47 5.322-1.27c1.378-.788 2.428-1.99 2.428-3.48s-1.05-2.692-2.428-3.48c-1.4-.8-3.283-1.27-5.322-1.27M5.75 17c0-.72.517-1.517 1.672-2.177c1.134-.648 2.751-1.073 4.578-1.073s3.444.425 4.578 1.073c1.155.66 1.672 1.458 1.672 2.177s-.517 1.517-1.672 2.177c-1.134.648-2.751 1.073-4.578 1.073s-3.444-.425-4.578-1.073C6.267 18.517 5.75 17.72 5.75 17"
      />
    </Svg>
  );
}

/* HISTORY ICON */
export function HistoryIc({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G fill="none" stroke={theme.text} strokeWidth={1.2}>
        <Path d="M3 10c0-3.771 0-5.657 1.172-6.828S7.229 2 11 2h2c3.771 0 5.657 0 6.828 1.172S21 6.229 21 10v4c0 3.771 0 5.657-1.172 6.828S16.771 22 13 22h-2c-3.771 0-5.657 0-6.828-1.172S3 17.771 3 14z" />
        <Path strokeLinecap="round" d="M8 10h8m-8 4h5" />
      </G>
    </Svg>
  );
}

/* EMAIL ICON */

export function MailBox({ size = 60, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G
        fill="none"
        stroke={theme.constColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={0.9}
      >
        <Path d="m7 8.5l2.942 1.74c1.715 1.014 2.4 1.014 4.116 0L17 8.5" />
        <Path d="M2.016 13.476c.065 3.065.098 4.598 1.229 5.733c1.131 1.136 2.705 1.175 5.854 1.254c1.94.05 3.862.05 5.802 0c3.149-.079 4.723-.118 5.854-1.254c1.131-1.135 1.164-2.668 1.23-5.733c.02-.986.02-1.966 0-2.952c-.066-3.065-.099-4.598-1.23-5.733c-1.131-1.136-2.705-1.175-5.854-1.254a115 115 0 0 0-5.802 0c-3.149.079-4.723.118-5.854 1.254c-1.131 1.135-1.164 2.668-1.23 5.733a69 69 0 0 0 0 2.952" />
      </G>
    </Svg>
  );
}

export function RightArr({ size = 10, color, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        fill="none"
        stroke={color || theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.4}
        d="M9 5l6 7-6 7"
      />
    </Svg>
  );
}

export function AddIcon({ size = 24, color, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        fill={color || theme.text}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2S2 6.477 2 12s4.477 10 10 10m.75-13a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25z"
      />
    </Svg>
  );
}
/* TRANSACTION HISTORY  */

export function TransactionHisIc({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={color}
        stroke={strokeColor || theme.constColor}
        strokeWidth={0.1}
        d="M7.5 2.25h2.228c1.093 0 2.245.393 3.327.987c1.09.598 2.159 1.428 3.098 2.368s1.767 2.006 2.364 3.092c.591 1.077.983 2.221.983 3.303v6.75a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V5.25a3 3 0 0 1 3-3m7.592 4.415a13 13 0 0 0-2.38-1.894q.038.234.038.479V7.5a1.5 1.5 0 0 0 1.5 1.5h2.25q.246 0 .481.038a13 13 0 0 0-1.889-2.373M9 12.75a.75.75 0 0 0 0 1.5h4a.75.75 0 0 0 0-1.5zm0 3a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5z"
      />
    </Svg>
  );
}

/* ACCOUNT LIMIT */
export function AccountLimIc({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={color}
        stroke={strokeColor || theme.constColor}
        strokeWidth={0.1}
        d="M10.45 15.5q.625.625 1.575.588T13.4 15.4L19 7l-8.4 5.6q-.65.45-.712 1.362t.562 1.538M5.1 20q-.55 0-1.012-.238t-.738-.712q-.65-1.175-1-2.437T2 14q0-2.075.788-3.9t2.137-3.175T8.1 4.788T12 4q2.05 0 3.85.775T19 6.888t2.15 3.125t.825 3.837q.025 1.375-.312 2.688t-1.038 2.512q-.275.475-.737.713T18.874 20z"
      />
    </Svg>
  );
}

/* BANK AND CARDS */

export function BankcardIc({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Defs>
        <Mask id="cardMask">
          <G fill="none">
            <Path
              fill="#fff"
              d="M14 4h-4C6.229 4 4.343 4 3.172 5.172c-.844.843-1.08 2.057-1.146 4.078h19.948c-.066-2.021-.302-3.235-1.146-4.078C19.657 4 17.771 4 14 4m-4 16h4c3.771 0 5.657 0 6.828-1.172S22 15.771 22 12q0-.662-.002-1.25H2.002Q1.999 11.338 2 12c0 3.771 0 5.657 1.172 6.828S6.229 20 10 20"
            />
            <Path
              fill="#000"
              fillRule="evenodd"
              clipRule="evenodd"
              d="M5.25 16a.75.75 0 0 1 .75-.75h4a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75m6.5 0a.75.75 0 0 1 .75-.75H14a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75"
            />
          </G>
        </Mask>
      </Defs>
      <Path
        fill={color}
        stroke={strokeColor || theme.constColor}
        strokeWidth={0.1}
        d="M0 0h24v24H0z"
        mask="url(#cardMask)"
      />
    </Svg>
  );
}

/* HEADSET */
export function HeadsetIcon({
  size = 28,
  color = "none",
  strokeColor = Colors.primary,
  strokeWidth = 1.9,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <G
        fill="none"
        stroke={strokeColor || theme.constColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      >
        <Path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z" />
        <Path d="M21 16v2a4 4 0 0 1-4 4h-5" />
      </G>
    </Svg>
  );
}

/* SHIELD */

export function ShieldCheckIcon({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        stroke={strokeColor || theme.constColor}
        strokeWidth={0.1}
        d="M3.378 5.082C3 5.62 3 7.22 3 10.417v1.574c0 5.638 4.239 8.375 6.899 9.536c.721.315 1.082.473 2.101.473c1.02 0 1.38-.158 2.101-.473C16.761 20.365 21 17.63 21 11.991v-1.574c0-3.198 0-4.797-.378-5.335c-.377-.537-1.88-1.052-4.887-2.081l-.573-.196C13.595 2.268 12.812 2 12 2s-1.595.268-3.162.805L8.265 3c-3.007 1.03-4.51 1.545-4.887 2.082M15.06 10.5a.75.75 0 0 0-1.12-.999l-3.011 3.374l-.87-.974a.75.75 0 0 0-1.118 1l1.428 1.6a.75.75 0 0 0 1.119 0z"
      />
    </Svg>
  );
}

/* FEEDBACK */

export function FeedBackIc({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        stroke={strokeColor || theme.constColor}
        strokeWidth={0.1}
        d="m13.087 21.388l.542-.916c.42-.71.63-1.066.968-1.262.338-.197.763-.204 1.613-.219 1.256-.021 2.043-.098 2.703-.372a5 5 0 0 0 2.706-2.706C22 14.995 22 13.83 22 11.5v-1c0-3.273 0-4.91-.737-6.112a5 5 0 0 0-1.65-1.651C18.41 2 16.773 2 13.5 2h-3c-3.273 0-4.91 0-6.112.737a5 5 0 0 0-1.651 1.65C2 5.59 2 7.228 2 10.5v1c0 2.33 0 3.495.38 4.413a5 5 0 0 0 2.707 2.706c.66.274 1.447.35 2.703.372.85.015 1.275.022 1.613.219.337.196.548.551.968 1.262l.542.916c.483.816 1.69.816 2.174 0M7.5 9.715c0 1.752 2.163 3.615 3.49 4.593.454.335.681.502 1.01.502s.556-.167 1.01-.502c1.327-.978 3.49-2.84 3.49-4.593 0-2.677-2.475-3.677-4.5-1.609-2.025-2.068-4.5-1.068-4.5 1.609"
      />
    </Svg>
  );
}
/* NAIRA ICON */

export function NairaIcon({
  size = 28,
  color = Colors.primary,
  strokeColor = Colors.white,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.052 1.25h-.104c-.899 0-1.648 0-2.242.08c-.628.084-1.195.27-1.65.725c-.456.456-.642 1.023-.726 1.65c-.057.427-.074 1.446-.078 2.32c-2.022.067-3.237.303-4.08 1.147C2 8.343 2 10.229 2 14s0 5.657 1.172 6.828S6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14s0-5.657-1.172-6.828c-.843-.844-2.058-1.08-4.08-1.146c-.004-.875-.02-1.894-.078-2.32c-.084-.628-.27-1.195-.726-1.65c-.455-.456-1.022-.642-1.65-.726c-.594-.08-1.344-.08-2.242-.08"
      />

      <Path
        d="M9 17V9h1.5l3 8h1.5V9M8 12h8M8 14h8"
        fill="none"
        stroke={theme.bgPrimary}
        strokeWidth={0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/* STORE ICON */

export function StoreIcon({ size = 28, color = Colors.primary, ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.435 1.25c-.57 0-1.053 0-1.453.041c-.426.044-.82.14-1.191.37s-.634.539-.864.9c-.215.34-.432.772-.687 1.282l-1.446 3.64c-.192.487-.376 1.07-.32 1.672c.056.607.31 1.196.74 1.725C2.702 11.375 3.33 11.75 4 11.75c.788 0 1.499-.331 2-.863c.501.532 1.212.863 2 .863s1.499-.331 2-.863c.501.532 1.212.863 2 .863s1.499-.331 2-.863c.501.532 1.212.863 2 .863s1.499-.331 2-.863c.501.532 1.212.863 2 .863c.67 0 1.298-.375 1.687-.86c.43-.529.684-1.118.74-1.725c.056-.602-.128-1.185-.32-1.672l-1.446-3.64c-.255-.51-.471-.943-.687-1.282c-.23-.361-.491-.67-.863-.9s-.765-.326-1.191-.37c-.4-.041-.884-.041-1.454-.041H7.435z"
      />

      <Path
        fill={color}
        d="M4 14.5
           a.5.5 0 0 0-.5.5v6
           a2 2 0 0 0 2 2h13
           a2 2 0 0 0 2-2v-6
           a.5.5 0 0 0-.5-.5H4z"
      />
    </Svg>
  );
}

/* RECHCHARGE */

export function AutoRechargreic({
  size = 24,
  color = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G fill="none">
        <G clipPath="url(#clipPathId)">
          <Path
            stroke={theme.text}
            strokeLinecap="round"
            strokeWidth={0.9}
            d="M13 2.001c3.114.01 4.765.108 5.828 1.17C20 4.344 20 6.23 20 10v4c0 3.771 0 5.657-1.172 6.828S15.771 22 12 22s-5.657 0-6.828-1.172S4 17.772 4 14v-2.999"
          />
          <Path
            fill={color}
            d="M2.73 4h-.75zm0 .8l-.554.506a.75.75 0 0 0 1.108 0zm1.284-.294a.75.75 0 1 0-1.108-1.012zm-1.46-1.012a.75.75 0 0 0-1.108 1.012zM8.54 1.83A.75.75 0 0 0 9.71.892zM6.38-.75c-2.494 0-4.4 2.193-4.4 4.75h1.5c0-1.86 1.36-3.25 2.9-3.25zM1.981 4v.8h1.5V4zm1.303 1.306l.73-.8l-1.108-1.012l-.73.8zm0-1.012l-.73-.8l-1.108 1.012l.73.8zM9.71.892C8.914-.1 7.726-.75 6.381-.75v1.5c.843 0 1.617.404 2.159 1.08z"
          />
          <Path
            fill={color}
            opacity={0.9}
            d="m10.27 3.2l.554-.505a.75.75 0 0 0-1.108 0zm-1.284.295a.75.75 0 1 0 1.108 1.01zm1.46 1.01a.75.75 0 0 0 1.108-1.01zm-5.87 1.801A.75.75 0 0 0 3.461 7.31zM6.62 8.75c2.494 0 4.4-2.192 4.4-4.75h-1.5c0 1.861-1.36 3.25-2.9 3.25zM11.02 4v-.8h-1.5V4zM9.717 2.695l-.73.8l1.108 1.01l.73-.8zm0 1.01l.73.8l1.108-1.01l-.73-.8zM3.46 7.31c.79.878 1.908 1.44 3.158 1.44v-1.5c-.785 0-1.509-.35-2.043-.944z"
          />
          <Path
            stroke={color}
            strokeLinecap="round"
            strokeWidth={1.5}
            d="M15 19H9"
            opacity={0.9}
          />
        </G>
        <Defs>
          <ClipPath id="clipPathId">
            <Path fill="#fff" d="M0 0h24v24H0z" />
          </ClipPath>
        </Defs>
      </G>
    </Svg>
  );
}

/* USSD */

export function UssdIc({
  size = 24,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <G fill="none" stroke={theme.constColor} strokeWidth={0.9}>
        <Path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11 7L8 17m8-10l-3 10m5-7H7m10 4H6"
        />
        <Path
          d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12Z"
          stroke={theme.text}
          opacity={0.9}
        />
      </G>
    </Svg>
  );
}

/* REACHARGE TO CASH */

export function RechargeCashIc({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G fill="none">
        <Path
          d="M9 19c-2.809 0-4.213 0-5.222-.674a4 4 0 0 1-1.104-1.104C2 16.213 2 14.81 2 12s0-4.213.674-5.222a4 4 0 0 1 1.104-1.104C4.787 5 6.19 5 9 5h6c2.809 0 4.213 0 5.222.674a4 4 0 0 1 1.104 1.104C22 7.787 22 9.19 22 12s0 4.213-.674 5.222a4 4 0 0 1-1.104 1.104C19.213 19 17.81 19 15 19z"
          stroke={theme.text}
          strokeWidth={0.9}
        />

        <Path
          d="M9 9a3 3 0 1 0 0 6m6-6a3 3 0 1 1 0 6"
          stroke={theme.constColor}
          strokeWidth={1}
          opacity={0.8}
        />

        {/* Vertical lines */}
        <Path
          d="M9 5v13.5M15 5v13.5"
          stroke={theme.constColor}
          strokeWidth={1}
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
}

/* CHECK MARK */

export function CheckCircleIc({ size = 24, color = Colors.white, ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22ZM17.4571 9.45711L11 15.9142L6.79289 11.7071L8.20711 10.2929L11 13.0858L16.0429 8.04289L17.4571 9.45711Z"
        fill={color}
      />
    </Svg>
  );
}

/* CANCEL TEXT */

export function CancelCircleIc({ size = 24, ...props }) {
  const theme = useThemeColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 10.5858L9.17157 7.75736L7.75736 9.17157L10.5858 12L7.75736 14.8284L9.17157 16.2426L12 13.4142L14.8284 16.2426L16.2426 14.8284L13.4142 12L16.2426 9.17157L14.8284 7.75736L12 10.5858Z"
        fill={theme.gray}
      />
    </Svg>
  );
}
/* CANCEL TEXT */

export function InfoIc({ size = 24, ...props }) {
  const theme = useThemeColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 9.5C12.8284 9.5 13.5 8.82843 13.5 8C13.5 7.17157 12.8284 6.5 12 6.5C11.1716 6.5 10.5 7.17157 10.5 8C10.5 8.82843 11.1716 9.5 12 9.5ZM14 15H13V10.5H10V12.5H11V15H10V17H14V15Z"
        fill={theme.constColor}
      />
    </Svg>
  );
}

/* LIGHT IC */

export function LightIc({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <G fill="none" stroke={theme.text} strokeWidth={0.9}>
        {/* Bulb outline */}
        <Path d="M4.5 9.5a7.5 7.5 0 1 1 12.501 5.59c-1.12 1.003-1.68 1.505-1.832 1.69c-.487.601-.508.65-.63 1.413c-.039.237-.039.593-.039 1.307c0 .935 0 1.402-.201 1.75a1.5 1.5 0 0 1-.549.549C13.402 22 12.935 22 12 22s-1.402 0-1.75-.201a1.5 1.5 0 0 1-.549-.549c-.201-.348-.201-.815-.201-1.75c0-.713 0-1.07-.038-1.307c-.123-.763-.144-.812-.631-1.412c-.151-.186-.712-.688-1.832-1.692A7.48 7.48 0 0 1 4.5 9.5Z" />

        {/* Base line (dim tone) */}
        <Path d="M14.5 19.5h-5" opacity={0.9} />

        {/* Zig-zag filament (dim tone) */}
        <Path
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke={theme.constColor}
          d="m12.786 8.5l-2.143 3h3l-2.143 3"
          opacity={4}
        />
      </G>
    </Svg>
  );
}

/* FOOTBALL */

export function FootballIc({ size = 24, ...props }) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        fill={theme.constColor}
        stroke={theme.constColor}
        strokeWidth={0.4}
        opacity={0.5}
        d="M20.185 17.75a.75.75 0 0 0 0-1.5zm-5.406 1.985l-.711-.237zm-1.299 1.528a.75.75 0 0 0 1.423.474zM3.998 16.25a.75.75 0 0 0 0 1.5zm5.405 3.485l.712-.237zm-.124 2.002a.75.75 0 0 0 1.423-.474zm-1.058-4.36l-.44.609zM5.556 5.46a.75.75 0 1 0-1.449.388zM5.25 7.215l-.725.194zM3.592 11.59l-.414-.626zm-1.965.399a.75.75 0 1 0 .828 1.251zm18.307-6.14a.75.75 0 1 0-1.449-.388zm-1.143 1.367l-.724-.194zm1.658 4.374l-.413.625zm1.137 1.65a.75.75 0 1 0 .828-1.251zM16.09 3.836a.75.75 0 1 0-.864-1.226zm-1.752.319l.432.612zm-4.672-.051l-.446.603zm-1.05-1.707a.75.75 0 1 0-.891 1.206zm5.876 8.278a.75.75 0 1 0 .574 1.386zm-3.254-1.417a.75.75 0 0 0 1.5 0zm3.05 5.037a.75.75 0 0 0-1.134.982zm-3.442.954a.75.75 0 1 0-1.18-.926zm-1.94-3.19a.75.75 0 1 0 .583-1.382zm11.279 4.191H18.57v1.5h1.615zm-6.117 3.248l-.588 1.765l1.423.474l.588-1.765zm4.502-3.248c-.678 0-1.25-.001-1.714.052c-.485.055-.93.176-1.333.467l.878 1.217c.12-.087.284-.155.625-.194c.36-.04.832-.042 1.544-.042zm-3.08 3.722c.226-.676.376-1.124.53-1.453c.144-.312.261-.447.38-.533l-.877-1.217c-.404.292-.658.675-.864 1.118c-.197.425-.377.968-.591 1.611zM3.999 17.75h1.615v-1.5H3.998zm4.694 2.222l.587 1.765l1.423-.474l-.587-1.765zm-3.08-2.222c.713 0 1.184.001 1.545.042c.34.04.505.107.625.194l.878-1.217c-.404-.29-.849-.412-1.333-.467c-.465-.053-1.037-.052-1.714-.052zm4.503 1.748c-.215-.643-.394-1.186-.591-1.611c-.206-.442-.46-.826-.864-1.118l-.878 1.217c.12.086.236.22.381.533c.153.33.303.777.529 1.453zM4.107 5.848l.418 1.561l1.45-.388l-.419-1.562zm-.929 5.115l-1.55 1.025l.827 1.251l1.55-1.025zm1.347-3.554c.184.689.305 1.145.359 1.504c.05.34.027.518-.025.656l1.403.532c.176-.466.177-.926.105-1.409c-.069-.463-.218-1.015-.393-1.67zm-.52 4.805c.566-.374 1.043-.688 1.402-.989c.374-.313.678-.659.855-1.124l-1.403-.532c-.052.138-.152.286-.416.507c-.278.233-.67.494-1.265.887zm14.48-6.754l-.418 1.561l1.449.388l.418-1.562zm1.55 6.754l1.552 1.025l.827-1.251l-1.551-1.025zm-1.968-5.193c-.175.656-.324 1.208-.393 1.671c-.072.483-.07.944.105 1.409l1.403-.532c-.052-.138-.075-.315-.025-.656c.054-.36.175-.815.359-1.504zm2.796 3.942c-.594-.393-.987-.654-1.265-.887c-.264-.22-.363-.369-.416-.507l-1.402.532c.176.465.48.811.854 1.124c.359.301.836.616 1.402.99zM15.226 2.61l-1.32.932l.864 1.225l1.32-.93zm-5.115.89L8.615 2.398l-.89 1.206L9.22 4.707zm3.794.042c-.582.41-.968.681-1.286.855c-.302.165-.475.204-.622.203l-.017 1.5c.498.005.93-.153 1.359-.387c.41-.225.877-.555 1.43-.946zM9.22 4.707c.546.403 1.005.743 1.41.977c.423.243.853.41 1.35.416l.017-1.5c-.148-.002-.32-.045-.618-.216c-.315-.181-.695-.46-1.268-.883zm8.974 4.435l-3.702 1.533l.574 1.386l3.702-1.533zm-5.455.116V5.35h-1.5v3.908zm3.79 7.629l-2.24-2.592l-1.135.982l2.24 2.591zm-7.718.954l2.035-2.592l-1.18-.926l-2.035 2.591zm.678-7.164L5.852 9.144l-.583 1.382l3.637 1.533z"
      />

      <Path
        fill={theme.text}
        stroke={theme.constColor}
        strokeWidth={0.1}
        opacity={0.6}
        d="m9.198 11.959l.716-.222zm.348-1.09l-.456-.596zm.373 3.427l-.717.22zm4.139 0l-.717-.222zm.373-3.427l-.455.595zm.348 1.09l.717.22zm-2.184-2.495l.455-.596zm-1.213 0l.456.596zm3.397 1.904l-.716.221zm-1.058 3.418l.464.59zm-3.465 0l-.464.59zm-1.058-3.418l.716.221zm2.941-1.308l1.837 1.404l.911-1.191l-1.837-1.405zm1.924 1.677l-.722 2.337l1.434.443l.721-2.337zm-.96 2.513h-2.23v1.5h2.23zm-2.467-.176l-.722-2.337l-1.433.443l.721 2.337zM10 11.464l1.837-1.404l-.911-1.192l-1.837 1.405zm3.975 0a.25.25 0 0 1 .087.125l1.433-.442a1.75 1.75 0 0 0-.609-.874zm.087.125a.25.25 0 0 1 0 .148l1.433.443a1.75 1.75 0 0 0 0-1.033zM13.05 8.87a1.75 1.75 0 0 0-1.062-.36v1.5q.083 0 .151.05zm-1.062-.36c-.373 0-.748.12-1.061.36l.91 1.19a.25.25 0 0 1 .152-.05zm1.353 5.565a.25.25 0 0 1-.084.123l.928 1.179c.272-.215.482-.511.59-.86zm-.084.123a.25.25 0 0 1-.153.053v1.5c.402 0 .78-.138 1.081-.374zm-2.384.053a.25.25 0 0 1-.153-.053l-.928 1.179c.3.236.679.374 1.081.374zm-.153-.053a.25.25 0 0 1-.084-.123l-1.434.443c.108.348.317.644.59.859zm-.806-2.46a.25.25 0 0 1 0-.148l-1.433-.442a1.75 1.75 0 0 0 0 1.033zm0-.148a.25.25 0 0 1 .087-.125l-.911-1.191a1.75 1.75 0 0 0-.609.874zm11.313.41c0 5.11-4.137 9.25-9.238 9.25v1.5c5.931 0 10.738-4.814 10.738-10.75zm-9.238 9.25c-5.102 0-9.239-4.14-9.239-9.25h-1.5c0 5.936 4.807 10.75 10.739 10.75zM2.75 12c0-5.11 4.137-9.25 9.239-9.25v-1.5C6.057 1.25 1.25 6.064 1.25 12zm9.239-9.25c5.1 0 9.238 4.14 9.238 9.25h1.5c0-5.936-4.807-10.75-10.738-10.75z"
      />
    </Svg>
  );
}

/* TV */

export function TvIC(props) {
  const theme = useThemeColors();

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" {...props}>
      <G fill="none">
        <Path
          stroke={theme.text}
          strokeWidth={0.9}
          d="M22 16c0 2.828 0 4.243-.879 5.121C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.879C2 20.243 2 18.828 2 16v-4c0-2.828 0-4.243.879-5.121C3.757 6 5.172 6 8 6h8c2.828 0 4.243 0 5.121.879C22 7.757 22 9.172 22 12z"
        />

        <Path
          stroke={theme.constColor}
          strokeLinecap="round"
          strokeWidth={2}
          d="M9 2l3 3.5L15 2"
          opacity={0.6}
        />

        <Path
          stroke={theme.text}
          strokeLinecap="round"
          strokeWidth={0.6}
          d="M16 6v16"
        />
        <Path
          stroke={theme.constColor}
          d="M20 16a1 1 0 1 0-2 0a1 1 0 0 0 2 0m0-4a1 1 0 1 0-2 0a1 1 0 0 0 2 0"
          opacity={0.6}
          strokeWidth={0.9}
        />
      </G>
    </Svg>
  );
}

/* CHECKMARK INFO LINE */

export function CheckLineIc({
  width = 24,
  height = 24,
  color = "currentColor",
  ...props
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" {...props}>
      {/* Main check mark */}
      <Path
        d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z"
        fill={color}
      />
      {/* Dual-tone shadow (lighter layer) */}
      <Path
        d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273"
        fill={color}
        opacity={0.5}
      />
    </Svg>
  );
}

/* INFOLINE IC */

export function InfoLineIc(props) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <Path
        d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM11 7H13V9H11V7ZM11 11H13V17H11V11Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function ArrowDownIc({ color = "black", ...props }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" {...props}>
      <Path
        d="m12.37 15.835 6.43-6.63C19.201 8.79 18.958 8 18.43 8H5.57c-.528 0-.771.79-.37 1.205l6.43 6.63c.213.22.527.22.74 0"
        fill={color}
        strokeWidth={0.4}
        stroke={color}
      />
    </Svg>
  );
}

export function CircleIc({ size = 24, color = "#9e98b3", ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10s10-4.47 10-10S17.53 2 12 2"
        fill={color}
        strokeWidth={0.4}
        stroke={color}
      />
    </Svg>
  );
}

export function CircleIcLight({ size = 24, color = "#9e98b3", ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10s10-4.47 10-10S17.53 2 12 2m0 17c-3.87 0-7-3.13-7-7s3.13-7 7-7s7 3.13 7 7s-3.13 7-7 7z"
        fill={color}
        stroke={color}
        strokeWidth={0.4}
      />
    </Svg>
  );
}
