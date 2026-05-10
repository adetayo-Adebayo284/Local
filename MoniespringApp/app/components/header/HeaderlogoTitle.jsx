import { View, Text, StyleSheet } from "react-native";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import ThemedGray from "../themedui/ThemedGray";
import React from "react";
import { Colors } from "../../constants/Colors";

const HeaderlogoTitle = ({
  title = "",
  showContent = true,
  contentPrefix = "",
  showStrong = true,
  strongText = "  ",
  contentSuffix = "",
  extraContentPrefixes = [],
   style,
}) => {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>{title}</ThemedText>

      {showContent && (
        <>
          {/* Main line */}
          <ThemedGray style={styles.content}>
            {contentPrefix}
            {showStrong ? (
              <ThemedText style={styles.strong}>{strongText}</ThemedText>
            ) : (
              strongText
            )}
            {` ${contentSuffix}`}
          </ThemedGray>

          {/* Spacer */}
          {extraContentPrefixes.length > 0 && <View style={{ height: 3 }} />}

          {/* Extra lines */}
          {extraContentPrefixes.map((item, index) => (
            <ThemedText key={index} style={styles.content}>
              {item.strong && <Text style={styles.strong}>{item.strong}</Text>}{" "}
              {item.prefix}
            </ThemedText>
          ))}
        </>
      )}
    </View>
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
    fontFamily: "Poppins-Bold",
  },
});

export default HeaderlogoTitle;
