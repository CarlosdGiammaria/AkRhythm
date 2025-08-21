import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Animated, TouchableOpacity, Text } from "react-native";
import { Calendar } from "react-native-calendars";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AtrasoPeriodico from "../components/Atraso"; // 🔹 Importar el nuevo componente

export default function CalendarScreen({ navigation }) {
  const [markedDates, setMarkedDates] = useState({});
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem("periodData");
      if (data) {
        const parsed = JSON.parse(data);
        const marks = {};
        parsed.forEach((item) => {
          marks[item.date] = {
            marked: true,
            selected: true,
            selectedColor: "#cdb4db",
          };
        });
        setMarkedDates(marks);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.1, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  return (
    <View style={styles.font}>
      <View style={styles.container}>

        {/* 🔹 Widget de atraso arriba del calendario */}
        <AtrasoPeriodico 
          onRegistrar={() =>
            navigation.navigate("DailyLogScreen", { date: new Date().toISOString().split("T")[0] })
          }
        />

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Calendar
            markedDates={markedDates}
            onDayPress={(day) => {
              animatePress();
              navigation.navigate("DailyLogScreen", { date: day.dateString });
            }}
            theme={{
              todayTextColor: "#2e335a",
              selectedDayBackgroundColor: "#b5e48c",
              arrowColor: "#7400b8",
              monthTextColor: "#3a0ca3",
              textDayFontWeight: "400",
              textMonthFontSize: 20,
              textDayFontSize: 16,
              // 👇 Tipografías Poppins
              textMonthFontFamily: "Poppins_700Bold",
              textDayFontFamily: "Poppins_400Regular",
              textDayHeaderFontFamily: "Poppins_600SemiBold",
            }}
            style={styles.calendar}
          />
        </Animated.View>

        {/* Botón flotante */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("Resumen")}
        >
          <Ionicons name="stats-chart" size={24} color="#2e335a" />
          <Text style={styles.fabText}>Resumen</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  font: {
    flex: 1,
    backgroundColor:"#2e335a"
  },
  container: {
    flex: 1,
    padding: 15,
  },
  calendar: {
    borderRadius: 20,
    elevation: 5,
    backgroundColor: "white",
    padding: 10,
  },
  fab: {
    position: "absolute",
    bottom: 40,
    right: 20,
    backgroundColor: "white",
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    elevation: 6,
  },
  fabText: {
    color: "#2e335a",
    marginLeft: 8,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
  },
});
