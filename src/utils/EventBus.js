// utils/EventBus.js
import { DeviceEventEmitter } from "react-native";

export const EventBus = {
  emit: (event, data) => DeviceEventEmitter.emit(event, data),
  on: (event, callback) => DeviceEventEmitter.addListener(event, callback),
  off: (subscription) => subscription.remove(),
};
