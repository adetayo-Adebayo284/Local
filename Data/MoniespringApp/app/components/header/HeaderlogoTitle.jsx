import { View, Text, StyleSheet } from "react-native";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import ThemedGray from "../themedui/ThemedGray";
import ThemedView from "../themedui/ThemedView";
import React from "react";

import { Colors } from "../../constants/Colors";

const HeaderlogoTitle = ({
  title = "",
  showContent = true,
  contentPrefix = "",
  showStrong = true, // <-- preserved
  strongText = "  ", // <-- preserved (default left as two spaces like original)
  contentMidText = "", // <-- new injected text (e.g. phone)
  contentMidStyle, // optional style for the injected text
  contentSuffix = "",
  extraContentPrefixes = [],
  style,
}) => {
  return (
    <ThemedView style={[styles.container, style]}>
      <ThemedText style={styles.title}>{title}</ThemedText>

      {showContent && (
        <>
          <ThemedGray style={styles.content}>
            {contentPrefix}

            {showStrong ? (
              <ThemedText style={styles.strong}>{strongText}</ThemedText>
            ) : (
              strongText
            )}

            {/* Injected middle text (if provided) */}
            {contentMidText ? (
              <ThemedText style={[styles.strongmid, contentMidStyle]}>
                {contentMidText}
              </ThemedText>
            ) : null}

            {` ${contentSuffix}`}
          </ThemedGray>

          {extraContentPrefixes.length > 0 && <View style={{ height: 3 }} />}

          {extraContentPrefixes.map((item, index) => (
            <ThemedText key={index} style={styles.content}>
              {item.strong && <Text style={styles.strong}>{item.strong}</Text>}{" "}
              {item.prefix}
            </ThemedText>
          ))}
        </>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start",
    marginVertical: -8,
    width: "100%",
  },
  title: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Medium",
    marginBottom: 5,
  },
  content: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  strong: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.sm,
  },
  strongmid: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
});

export default HeaderlogoTitle;
