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
          <Stack.Screen name="Calendario"
            options={{ headerShown: false }}
            component={CalendarScreen} />
          <Stack.Screen
            name="DailyLogScreen"
            component={DailyLogScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Resumen"
            options={{ headerShown: false }}
            component={SummaryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
