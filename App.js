import React from "react";
import { Provider as PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { ActivityIndicator, View } from "react-native";

import DailyLogScreen from "./src/Screens/DailyLogScreen";
import CalendarScreen from "./src/Screens/CalendarScreen";
import SummaryScreen from "./src/Screens/SummaryScreen";

import { 
  useFonts, 
  Poppins_400Regular, 
  Poppins_600SemiBold, 
  Poppins_700Bold 
} from "@expo-google-fonts/poppins";

const Stack = createStackNavigator();

export default function App() {
  let [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ec407a" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen 
            name="Calendario" 
            component={CalendarScreen} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="DailyLogScreen" 
            component={DailyLogScreen} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="Resumen" 
            component={SummaryScreen} 
            options={{ headerShown: false }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
