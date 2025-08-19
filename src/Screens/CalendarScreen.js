import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { Button } from "react-native-paper";
import { Calendar } from "react-native-calendars";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtrasoPeriodico from "../components/Atraso";

export default function CalendarScreen({ navigation }) {
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await AsyncStorage.getItem("periodData");
    if (data) {
      const parsed = JSON.parse(data);
      const marks = {};
      parsed.forEach((item) => {
        marks[item.date] = { marked: true, dotColor: "red" };
      });
      setMarkedDates(marks);
    }
  };

  return (
    <View style={styles.container}>
      <Calendar
        markedDates={markedDates}
        onDayPress={(day) =>
          navigation.navigate("DailyLogScreen", { date: day.dateString })
        }
      />
      <Button
        mode="contained"
        style={styles.button}
        onPress={() => navigation.navigate("Resumen")}
      >
        Ver Resumen
      </Button>
      {/* <AtrasoPeriodico onRegistrar={() => navigation.navigate("DailyLogScreen")} />
 */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#fff" },
  button: { marginTop: 20 },
});
