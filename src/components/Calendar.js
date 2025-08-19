// Calendar.js
import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";

export default function CalendarScreen({ navigation }) {
  const [selected, setSelected] = useState("");

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={(day) => {
          setSelected(day.dateString);
          navigation.navigate("DailyForm", { date: day.dateString });
        }}
        markedDates={{
          [selected]: { selected: true, disableTouchEvent: true, selectedDotColor: "orange" }
        }}
        theme={{
          todayTextColor: "#00adf5",
          selectedDayBackgroundColor: "#00adf5",
          arrowColor: "#00adf5",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    justifyContent: "center",
    alignContent:"center",
  },
});
