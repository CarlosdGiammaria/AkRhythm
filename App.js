import React from "react";
import { Provider as PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import DailyLogScreen from "./src/Screens/DailyLogScreen";
import CalendarScreen from "./src/Screens/CalendarScreen";
import SummaryScreen from "./src/Screens/SummaryScreen"

const Stack = createStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Calendario" component={CalendarScreen} />
          <Stack.Screen
            name="DailyLogScreen"
            component={DailyLogScreen}
            options={{ title: "Registro Diario" }}
          />

          <Stack.Screen name="Resumen" component={SummaryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
