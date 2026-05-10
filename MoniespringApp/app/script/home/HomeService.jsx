import React, { useEffect, useState, memo } from "react";
import { StyleSheet } from "react-native";
import serviceData from "../../../assets/data/HomeService.json";
import { useNavigation } from "@react-navigation/native";
import HomeServiceItem from "./HomeServ";
import ThemedCard from "../../components/themedui/ThemedCard";
import { useThemeColors } from "../../context/useThemeColors";
import { spacing } from "../../utils/responsive/Spacing";


// Memoized ServicePage
const ServicePage = memo(({ items }) => {
  const navigation = useNavigation();
  const theme = useThemeColors();

  return (
    <ThemedCard style={styles.serviceContainer}>
      {items.map((item) => (
        <HomeServiceItem
          key={item.id}
          item={item}
          theme={theme}
          navigation={navigation}
          tintColor={item.label === "Air2Cash" ? theme.constColor : undefined}
        />
      ))}
    </ThemedCard>
  );
});

const HomeService = () => {
  const [services, setServices] = useState([]);
  const navigation = useNavigation();
  const theme = useThemeColors();

  useEffect(() => {
    const flatList = serviceData.flatMap((page) => page.items);
    setServices(flatList.slice(0, 8));
  }, []);

  return (
    <ThemedCard style={styles.container}>
      {/* Service Grid */}
      <ThemedCard style={styles.serviceContainer}>
        {services.map((item) => (
          <HomeServiceItem
            key={item.id}
            item={item}
            theme={theme}
            navigation={navigation}
            tintColor={item.label === "Air2Cash" ? theme.constColor : undefined}
          />
        ))}
      </ThemedCard>
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    padding: spacing.pH10,
    width: "100%",
  },

  serviceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 5,
  },
});

export default HomeService;
