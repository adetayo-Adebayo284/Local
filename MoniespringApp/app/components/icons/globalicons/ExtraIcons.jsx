import React from "react";
import Svg, { Path, G, Circle, Ellipse } from "react-native-svg";
import { Colors } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";

export function TransaferTbnkIc(props) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle cx="7" cy="16.5" r="2.2" fill="currentColor" />

      <Path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="m20.352 10.52l-1.716 5.15c-1.21 3.63-1.816 5.446-2.703 5.962c-.844.49-1.887.49-2.73 0
           c-.888-.516-1.493-2.331-2.703-5.962c-.195-.583-.292-.874-.455-1.118a2.2 2.2 0 0 0-.597-.597
           c-.244-.163-.535-.26-1.118-.454c-3.63-1.21-5.446-1.816-5.962-2.703a2.72 2.72 0 0 1 0-2.731
           C2.884 7.18 4.7 6.575 8.33 5.364l5.15-1.716c4.498-1.5 6.747-2.25 7.934-1.062s.438 3.436-1.062 7.935m-7.306.382
           a.75.75 0 0 1 .006-1.06l4.21-4.165a.75.75 0 1 1 1.055 1.067l-4.21 4.164a.75.75 0 0 1-1.061-.006"
      />
    </Svg>
  );
}

export default function ToBankIc({ size = 24, color = "currentColor" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fill={color}
        d="M12.784 2.436a1.74 1.74 0 0 0-1.568 0L3.452 6.344c-1.64.825-1.074 3.327.784 3.327H6.25v7.579H4.5a2.25 2.25 0 0 0 0 4.5h15a2.25 2.25 0 0 0 0-4.5h-1.75V9.67h2.014c1.858 0 2.423-2.501.784-3.326zM7.75 17.25V9.67h3.5v7.58zm5 0V9.67h3.5v7.58z"
      />
    </Svg>
  );
}

export function UploadIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G
        stroke={theme.constColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      >
        <Path
          d="M3 15c0 2.828 0 4.243.879 5.121C4.757 21 6.172 21 9 21h6c2.828 0 4.243 0 5.121-.879C21 19.243 21 17.828 21 15"
          opacity={0.5}
        />

        <Path
          d="M12 16V3m0 0l4 4.375M12 3L8 7.375"
          stroke={theme.text}
          strokeWidth={1.1}
        />
      </G>
    </Svg>
  );
}

/* RECEIPT VIEW */
export function ViewIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G strokeLinecap="round">
        <Path d="M20 7H4" strokeWidth={1.1} stroke={theme.text} />

        <Path
          d="M20 12H4"
          opacity={0.5}
          strokeWidth={1.2}
          stroke={theme.constColor}
        />

        <Path d="M20 17H4" strokeWidth={1.1} stroke={theme.text} />
      </G>
    </Svg>
  );
}

/* RECEIPT USERADD */

export function UserAddIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G fill="none" stroke="currentColor" strokeWidth={0.6}>
        {/* User head */}
        <Circle cx={12} cy={6} r={4} strokeWidth={1} stroke={theme.text} />

        {/* User body with lighter opacity */}
        <Path
          d="M15 13.327A13.6 13.6 0 0 0 12 13c-4.418 0-8 2.015-8 4.5S4 22 12 22c5.687 0 7.331-1.018 7.807-2.5"
          opacity={0.7}
          strokeWidth={1.1}
          stroke={theme.text}
        />

        {/* Plus-circle for Add */}
        <Circle
          cx={18}
          cy={16}
          r={4}
          strokeWidth={1.1}
          stroke={theme.constColor}
        />

        {/* Plus sign inside the circle */}
        <Path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 14.667v2.666M16.667 16h2.666"
          strokeWidth={1.3}
          stroke={theme.constColor}
        />
      </G>
    </Svg>
  );
}

/* RECEIPT USER ADDED */

export function UserAddedIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G fill="none" stroke="currentColor" strokeWidth={0.6}>
        {/* User head */}
        <Circle cx={12} cy={6} r={4} strokeWidth={1} stroke={theme.text} />

        {/* User body with lighter opacity */}
        <Path
          d="M14 20.834c-.634.108-1.305.166-2 .166c-3.866 0-7-1.79-7-4s3.134-4 7-4c1.713 0 3.283.352 4.5.936"
          opacity={0.7}
          strokeWidth={1.1}
          stroke={theme.text}
        />

        {/* Status circle */}
        <Circle
          cx={17}
          cy={18}
          r={4}
          strokeWidth={1.1}
          stroke={theme.constColor}
        />

        {/* Check mark */}
        <Path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m15.667 18l.833 1l1.833-1.889"
          strokeWidth={1.3}
          stroke={theme.constColor}
        />
      </G>
    </Svg>
  );
}

/* USER CARD DETAILS */

export function UserCardIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G fill="none" stroke="currentColor" strokeWidth={0.6}>
        {/* User head */}
        <Circle cx={9} cy={9} r={2} strokeWidth={1} stroke={theme.constColor} />

        {/* User body */}
        <Path
          d="M13 15c0 1.105 0 2-4 2s-4-.895-4-2s1.79-2 4-2s4 .895 4 2Z"
          opacity={0.7}
          strokeWidth={1.1}
          stroke={theme.constColor}
        />

        {/* Card outline with lighter opacity */}
        <Path
          d="M2 12c0-3.771 0-5.657 1.172-6.828S6.229 4 10 4h4c3.771 0 5.657 0 6.828 1.172S22 8.229 22 12s0 5.657-1.172 6.828S17.771 20 14 20h-4c-3.771 0-5.657 0-6.828-1.172S2 15.771 2 12Z"
          opacity={0.5}
          strokeWidth={1.1}
          stroke={theme.text}
        />

        {/* Card details lines */}
        <Path
          strokeLinecap="round"
          d="M19 12h-4m4-3h-5"
          strokeWidth={0.9}
          stroke={theme.text}
        />
        <Path
          strokeLinecap="round"
          d="M19 15h-3"
          opacity={0.9}
          strokeWidth={0.9}
          stroke={theme.text}
        />
      </G>
    </Svg>
  );
}

{
  /* Gallery */
}
export function GalleryIc(props) {
  const theme = useThemeColors();
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" {...props}>
      <G fill="none" strokeLinecap="round">
        <Path
          d="M22 12c0 4.714 0 7.071-1.465 8.535C19.072 22 16.714 22 12 22s-7.071 0-8.536-1.465C2 19.072 2 16.714 2 12s0-7.071 1.464-8.536C4.93 2 7.286 2 12 2"
          stroke={theme.text}
          strokeWidth={0.9}
        />
        <Path
          d="m2 12.5 1.752-1.533a2.3 2.3 0 0 1 3.14.105l4.29 4.29a2 2 0 0 0 2.564.222l.299-.21a3 3 0 0 1 3.731.225L21 18.5"
          opacity={0.5}
          stroke={theme.text}
          strokeWidth={0.9}
        />
        <Path
          strokeLinejoin="round"
          d="M17 2v9m0-9l3 3m-3-3-3 3"
          stroke={theme.constColor}
          strokeWidth={1.1}
        />
      </G>
    </Svg>
  );
}

export function Printeric(props) {
  const theme = useThemeColors();

  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" {...props}>
      <G fill="none">
        <Path
          d="M6 17.983c-1.553-.047-2.48-.22-3.121-.862C2 16.243 2 14.828 2 12s0-4.243.879-5.121C3.757 6 5.172 6 8 6h8c2.828 0 4.243 0 5.121.879C22 7.757 22 9.172 22 12s0 4.243-.879 5.121c-.641.642-1.567.815-3.121.862"
          stroke={theme.text}
          strokeWidth={0.9}
        />
        <Path
          strokeLinecap="round"
          d="M18 12v4c0 2.828 0 4.243-.879 5.121C16.243 22 14.828 22 12 22s-4.243 0-5.121-.879C6 20.243 6 18.828 6 16v-4"
          stroke={theme.constColor}
          strokeWidth={0.9}
        />
        <Path
          d="M17.983 6c-.047-1.553-.22-2.48-.861-3.121C16.242 2 14.829 2 12 2s-4.242 0-5.121.879C6.238 3.52 6.064 4.447 6.018 6"
          opacity={0.5}
          stroke={theme.text}
          strokeWidth={0.9}
        />
        <Path
          strokeLinecap="round"
          d="M19.5 12.443C17.873 11.713 15.412 11 12 11s-5.873.713-7.5 1.443"
          stroke={theme.constColor}
          strokeWidth={1.1}
        />
      </G>
    </Svg>
  );
}

/* TRASH */
export function TrashIcon({
  size = 16,
  strokeColor = "#9e98b3",
  strokeWidth = 1.1,
  ...props
}) {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
}

/* DISMISS */

export function DismissIc({ size = 16, color = "#9e98b3", ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z"
        fill={color}
      />
    </Svg>
  );
}
/* CHECKSMALL */

export function ChecksmallIc({ size = 16, color = Colors.primary, ...props }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(props || {})}>
      <Path
        d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z"
        fill={color}
      />
    </Svg>
  );
}

/* CAMERA IC */

export function CameraIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
        {/* Lens circle */}
        <Circle cx={12} cy={13} r={3} stroke={theme.constColor} />

        {/* Camera body */}
        <Path
          d="M10 20h4c2.809 0 4.214 0 5.222-.674a4 4 0 0 0 1.104-1.104C21 17.213 21 15.81 21 13s0-4.213-.674-5.222a4 4 0 0 0-1.104-1.104C18.213 6 16.81 6 14 6h-4c-2.809 0-4.213 0-5.222.674a4 4 0 0 0-1.104 1.104C3 8.787 3 10.19 3 12.998V13c0 2.809 0 4.213.674 5.222a4 4 0 0 0 1.104 1.104C5.787 20 7.19 20 10 20Z"
          opacity={1}
          stroke={theme.text}
        />

        {/* Flash dot */}
        <Path d="M18 10h-.5" stroke={theme.constColor} />

        {/* Top line */}
        <Path d="M14.5 3.5h-5" opacity={1} />
      </G>
    </Svg>
  );
}

/* CAMERA ADD */
export function CameraAddIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      <G
        fill="none"
        stroke={theme.constColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      >
        {/* Camera outer shape + lens */}
        <Path d="M12 20H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1a2 2 0 0 0 2-2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v3.5" />

        {/* Add icon */}
        <Path d="M16 19h6m-3-3v6" />

        {/* Lens circle */}
        <Path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0-6 0" />
      </G>
    </Svg>
  );
}

/* FROM ALBUM */

export function AlbumIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" {...props}>
      <G strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
        {/* Album outer body */}
        <Path
          d="M2.384 13.793c-.447-3.164-.67-4.745.278-5.77C3.61 7 5.298 7 8.672 7h6.656c3.374 0 5.062 0 6.01 1.024s.724 2.605.278 5.769l-.422 3c-.35 2.48-.525 3.721-1.422 4.464s-2.22.743-4.867.743h-5.81c-2.646 0-3.97 0-4.867-.743s-1.072-1.983-1.422-4.464z"
          stroke={theme.text}
        />

        {/* Top cover */}
        <Path
          d="M19.562 7a2.132 2.132 0 0 0-2.1-2.5H6.538a2.132 2.132 0 0 0-2.1 2.5M17.5 4.5c.028-.26.043-.389.043-.496a2 2 0 0 0-1.787-1.993C15.65 2 15.52 2 15.26 2H8.74c-.26 0-.391 0-.497.011a2 2 0 0 0-1.787 1.993c0 .107.014.237.043.496"
          opacity={1}
          stroke={theme.text}
        />

        {/* Small circle inside (album marker) */}
        <Circle
          cx={16.5}
          cy={11.5}
          r={1.5}
          opacity={1}
          stroke={theme.constColor}
        />

        {/* Bottom landscape / gallery detail */}
        <Path
          d="m20 20l-2.884-2.149c-.93-.692-2.316-.761-3.34-.166l-.266.155c-.712.414-1.68.345-2.294-.164l-3.839-3.177c-.766-.634-1.995-.668-2.81-.078l-1.324.96"
          opacity={1}
          stroke={theme.constColor}
        />
      </G>
    </Svg>
  );
}

/* FACEID IC */

export function FaceIdIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" {...props}>
      <G fill="none">
        <Path
          stroke={theme.constColor}
          strokeLinecap="round"
          strokeWidth={1.8}
          d="M9 16c.85.63 1.885 1 3 1s2.15-.37 3-1"
        />
        <Ellipse cx={15} cy={10.5} rx={1} ry={1.5} fill={theme.constColor} />
        <Ellipse cx={9} cy={10.5} rx={1} ry={1.5} fill={theme.constColor} />
        <Path
          stroke={theme.constColor}
          strokeLinecap="round"
          strokeWidth={1.8}
          d="M22 14c0 3.771 0 5.657-1.172 6.828S17.771 22 14 22m-4 0c-3.771 0-5.657 0-6.828-1.172S2 17.771 2 14m8-12C6.229 2 4.343 2 3.172 3.172S2 6.229 2 10m12-8c3.771 0 5.657 0 6.828 1.172S22 6.229 22 10"
        />
      </G>
    </Svg>
  );
}

/* fingerpintic */

export function FingerSmallIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" {...props}>
      <G
        fill="none"
        stroke={theme.constColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
      >
        <Path d="M9 11a3 3 0 0 1 6 0c0 1.657.612 3.082 1 4" />
        <Path d="M12 11v1.75c-.001 1.11.661 2.206 1 3.25m-4-1.75c.068.58.358 1.186.5 1.75" />
        <Path d="M4 8V6a2 2 0 0 1 2-2h2" />
        <Path d="M4 16v2a2 2 0 0 0 2 2h2" />
        <Path d="M16 4h2a2 2 0 0 1 2 2v2" />
        <Path d="M16 20h2a2 2 0 0 0 2-2v-2" />
      </G>
    </Svg>
  );
}

/* Backspaceic */

export function BackspaceIc(props) {
  const theme = useThemeColors();

  return (
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M20 6a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5-5a1.5 1.5 0 0 1 0-2l5-5zm-8 4l4 4m0-4l-4 4"
        stroke={theme.text}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function HmSaving({
  color = Colors.primary,

  ...props
}) {
  const theme = useThemeColors();
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        fill={color}
        fillRule="evenodd"
        d="M12.052 1.25h-.104c-.899 0-1.648 0-2.242.08c-.628.084-1.195.27-1.65.725c-.456.456-.642 1.023-.726 1.65c-.057.427-.074 1.446-.078 2.32c-2.022.067-3.237.303-4.08 1.147C2 8.343 2 10.229 2 14s0 5.657 1.172 6.828S6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14s0-5.657-1.172-6.828c-.843-.844-2.058-1.08-4.08-1.146c-.004-.875-.02-1.894-.078-2.32c-.084-.628-.27-1.195-.726-1.65c-.455-.456-1.022-.642-1.65-.726c-.594-.08-1.344-.08-2.242-.08m3.196 4.752c-.005-.847-.019-1.758-.064-2.097c-.063-.461-.17-.659-.3-.789s-.328-.237-.79-.3c-.482-.064-1.13-.066-2.094-.066s-1.612.002-2.095.067c-.461.062-.659.169-.789.3s-.237.327-.3.788c-.045.34-.06 1.25-.064 2.097Q9.34 5.999 10 6h4q.662 0 1.248.002"
        clipRule="evenodd"
      />

      <Path
        d="M9 17V9h1.5l3 8h1.5V9M8 12h8M8 14h8"
        stroke={theme.bgSecondary}
        strokeWidth={0.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
