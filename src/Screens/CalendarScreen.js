import React, { useState, useEffect } from "react";
import { StyleSheet, Animated, useColorScheme } from "react-native";
import { Calendar } from "react-native-calendars";
import { LinearGradient } from "expo-linear-gradient";
import { FAB } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function CalendarScreen({ navigation }) {
  const [markedDates, setMarkedDates] = useState({});
  const fadeAnim = new Animated.Value(0);
  const scheme = useColorScheme();

  useEffect(() => {
    loadData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadData = async () => {
    const data = await AsyncStorage.getItem("periodData");
    if (data) {
      const parsed = JSON.parse(data);
      const marks = {};
      parsed.forEach((item) => {
        marks[item.date] = { marked: true, dotColor: "#ff4d6d" };
      });
      setMarkedDates(marks);
    }
  };

  const isDark = scheme === "dark";

  return (
    <LinearGradient
      colors={isDark ? ["#1e1e2e", "#121212"] : ["#cdb4db", "#b5e2fa", "#dee2ff"]}
      style={styles.gradient}
    >
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <Calendar
          markedDates={markedDates}
          theme={{
            backgroundColor: "transparent",
            calendarBackground: isDark ? "#1e1e2e" : "white",
            textSectionTitleColor: isDark ? "#a5b4fc" : "#7b2cbf",
            selectedDayBackgroundColor: isDark ? "#6366f1" : "#7b2cbf",
            selectedDayTextColor: "#fff",
            todayTextColor: isDark ? "#60a5fa" : "#4361ee",
            dayTextColor: isDark ? "#f3f4f6" : "#3a0ca3",
            arrowColor: isDark ? "#818cf8" : "#7209b7",
            monthTextColor: isDark ? "#c7d2fe" : "#560bad",
            textDayFontWeight: "500",
            textMonthFontSize: 18,
            textDayFontSize: 15,
          }}
          onDayPress={(day) =>
            navigation.navigate("DailyLogScreen", { date: day.dateString })
          }
        />

        <FAB
          icon="chart-bar"
          label="Resumen"
          style={styles.fab}
          color="#fff"
          onPress={() => navigation.navigate("Resumen")}
        />
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: "#7b2cbf",
    borderRadius: 30,
    elevation: 5,
  },
});
