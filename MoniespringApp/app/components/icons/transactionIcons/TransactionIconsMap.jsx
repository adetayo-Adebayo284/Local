import React from "react";
import {
  Svg,
  Path,
  Defs,
  Mask,
  G,
  ClipPath,
  Rect,
  Circle,
} from "react-native-svg";
import { Colors } from "../../../constants/Colors";

/* Outflow */

export function OutflowIc({
  size = 20,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G
        fill="none"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeWidth={1.5}
      >
        <Path strokeLinejoin="round" d="M13 11l9-9m0 0h-5.344M22 2v5.344" />
        <Path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10s10-4.477 10-10" />
      </G>
    </Svg>
  );
}

/* INFLOW */
export function InflowIc({
  size = 20,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G
        fill="none"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeWidth={1.5}
      >
        <Path strokeLinejoin="round" d="M10 14l-8 8m0 0h6m-6 0v-6" />
        <Path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2S2 6.477 2 12" />
      </G>
    </Svg>
  );
}

/* AIRTIME */
export function AirtimeIc({
  size = 22,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G fill="none" stroke={strokeColor} strokeWidth={1.6}>
        <Path d="M4 10c0-3.771 0-5.657 1.172-6.828S8.229 2 12 2s5.657 0 6.828 1.172S20 6.229 20 10v4c0 3.771 0 5.657-1.172 6.828S15.771 22 12 22s-5.657 0-6.828-1.172S4 17.771 4 14z" />
        <Path strokeLinecap="round" d="M15 19H9" />

        <G fill={color} stroke="none">
          <Rect x="9.5" y="7.5" width="1.2" height="4" rx="0.6" />
          <Rect x="11.2" y="6.5" width="1.2" height="5" rx="0.6" />
          <Rect x="12.9" y="5.5" width="1.2" height="6" rx="0.6" />
        </G>
      </G>
    </Svg>
  );
}

export function MobileDataIc({
  size = 22,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <G fill="none" stroke={strokeColor} strokeWidth={1.6}>
        {/* Phone body */}
        <Path d="M4 10c0-3.771 0-5.657 1.172-6.828S8.229 2 12 2s5.657 0 6.828 1.172S20 6.229 20 10v4c0 3.771 0 5.657-1.172 6.828S15.771 22 12 22s-5.657 0-6.828-1.172S4 17.771 4 14z" />
        <Path strokeLinecap="round" d="M15 19H9" />

        {/* WiFi arcs */}
        <G
          stroke={strokeColor}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
        >
          <Path d="M8 8c2.7-2.7 5.3-2.7 8 0" />
          <Path d="M9.5 9.5c1.8-1.8 3.2-1.8 5 0" />
          <Path d="M11 11c0.9-0.9 1.1-0.9 2 0" />
        </G>
      </G>
    </Svg>
  );
}

/* SPRINGCASH */

export function SpringcashIc({
  size = 21,
  color = Colors.primary,
  strokeColor = Colors.primary,
  ...props
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        stroke={strokeColor}
        strokeWidth={0.02}
        d="M11.943 1.25c-2.309 0-4.118 0-5.53.19c-1.444.194-2.584.6-3.479 1.494c-.895.895-1.3 2.035-1.494 3.48c-.19 1.411-.19 3.22-.19 5.529v.114c0 2.309 0 4.118.19 5.53c.194 1.444.6 2.584 1.494 3.479c.895.895 2.035 1.3 3.48 1.494c1.411.19 3.22.19 5.529.19h.114c2.309 0 4.118 0 5.53-.19c1.444-.194 2.584-.6 3.479-1.494c.895-.895 1.3-2.035 1.494-3.48c.19-1.411.19-3.22.19-5.529v-.114c0-2.309 0-4.118-.19-5.53c-.194-1.444-.6-2.584-1.494-3.479c-.895-.895-2.035-1.3-3.48-1.494c-1.411-.19-3.22-.19-5.529-.19zm-.693 1.5c-1.994.002-3.477.02-4.636.176c-1.279.172-2.05.5-2.62 1.069c-.569.57-.896 1.34-1.068 2.619c-.155 1.159-.174 2.642-.176 4.636h4.164a4 4 0 0 1-.756-1.527C5.619 7.57 7.57 5.619 9.723 6.158a4 4 0 0 1 1.527.756zm-8.5 10c.002 1.994.02 3.477.176 4.636c.172 1.279.5 2.05 1.069 2.62c.57.569 1.34.896 2.619 1.068c1.159.155 2.642.174 4.636.176v-7.126A4.75 4.75 0 0 1 7 16.75a.75.75 0 0 1 0-1.5a3.25 3.25 0 0 0 3.163-2.5zm10 8.5c1.994-.002 3.477-.02 4.636-.176c1.279-.172 2.05-.5 2.62-1.069c.569-.57.896-1.34 1.068-2.619c.155-1.159.174-2.642.176-4.636h-7.413A3.25 3.25 0 0 0 17 15.25a.75.75 0 0 1 0 1.5a4.75 4.75 0 0 1-4.25-2.626zm8.5-10h-4.164a4 4 0 0 0 .757-1.527c.538-2.153-1.413-4.104-3.565-3.565a4 4 0 0 0-1.528.756V2.75c1.994.002 3.477.02 4.636.176c1.279.172 2.05.5 2.62 1.069c.569.57.896 1.34 1.068 2.619c.155 1.159.174 2.642.176 4.636m-8.5 0v-1.22a2.5 2.5 0 0 1 1.891-2.417a1.44 1.44 0 0 1 1.746 1.746a2.5 2.5 0 0 1-2.415 1.891zm-1.5-1.223a2.5 2.5 0 0 0-1.891-2.414a1.44 1.44 0 0 0-1.746 1.746a2.5 2.5 0 0 0 2.415 1.891h1.222z"
      />
    </Svg>
  );
}
