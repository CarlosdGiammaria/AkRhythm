import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { EventBus } from "../utils/EventBus";

export default function AtrasoPeriodico({ onRegistrar }) {
  const [mensaje, setMensaje] = useState(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // ✅ Calcular duración promedio entre inicios de periodo
  const calcularDuracionMediaCiclos = (data) => {
    const inicios = data
      .filter((d) => d.inicioPeriodo)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((d) => new Date(d.date));

    if (inicios.length < 2) return null;

    let sumaDias = 0;
    for (let i = 1; i < inicios.length; i++) {
      sumaDias += (inicios[i] - inicios[i - 1]) / (1000 * 60 * 60 * 24);
    }

    return Math.round(sumaDias / (inicios.length - 1));
  };

  // ✅ Calcular atraso o días que faltan
  const calcularEstadoPeriodo = (data) => {
    const duracionMedia = calcularDuracionMediaCiclos(data);
    if (!duracionMedia) return null;

    const inicios = data
      .filter((d) => d.inicioPeriodo)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (inicios.length === 0) return null;

    const ultimaFecha = new Date(inicios[0].date);
    const fechaEsperada = new Date(ultimaFecha);
    fechaEsperada.setDate(ultimaFecha.getDate() + duracionMedia);

    const hoy = new Date();
    const diff = Math.floor((hoy - fechaEsperada) / (1000 * 60 * 60 * 24));

    if (diff === 0) return { dias: 0, tipo: "esperado" };
    if (diff < 0) return { dias: Math.abs(diff), tipo: "faltan" };
    return { dias: diff, tipo: "atraso" };
  };

  // ✅ Escuchar cambios en los datos con EventBus
  useEffect(() => {
    const fetchData = async () => {
      const stored = await AsyncStorage.getItem("periodData");
      const data = stored ? JSON.parse(stored) : [];
      const estado = calcularEstadoPeriodo(data);
      setMensaje(estado);
      setLoading(false);
    };

    fetchData();

    const subscription = EventBus.on("dataUpdated", fetchData);
    return () => {
      EventBus.off(subscription);
    };
  }, []);

  // ✅ Animación al mostrar datos
  useEffect(() => {
    if (mensaje !== null) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [mensaje]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>Cargando información...</Text>
      </View>
    );
  }

  if (mensaje === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>No hay suficientes datos para calcular el período.</Text>
      </View>
    );
  }

  const renderTexto = () => {
    if (mensaje.tipo === "esperado") return "Día(s) para el próximo período";
    if (mensaje.tipo === "faltan") return "Día(s) para el próximo período";
    if (mensaje.tipo === "atraso") return "Día(s) de atraso";
  };

  return (
    <View style={styles.container}>
      {/* 🔴 Círculo con gradiente */}
      <View style={styles.circle}
      >
        <Animated.Text
          style={[
            styles.daysNumber,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          {mensaje.dias}
        </Animated.Text>
        <Text style={styles.label}>{renderTexto()}</Text>
      </View>

      {/* 🔴 Botón con gradiente */}
      <View style={styles.buttonWrapper}>
      <TouchableOpacity onPress={onRegistrar} style={styles.button}>
          <Text style={styles.buttonText}>Registrar regla</Text>
      </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
  },
  circle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    borderWidth: 4,
    borderColor: "#fff",
    backgroundColor:"white",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 6,
    padding: 10,
  },
  daysNumber: {
    fontSize: 80,
    fontFamily: "Poppins_700Bold",
    color: "#2e335a",
    textShadowColor: "rgba(0,0,0,0.15)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontFamily: "Poppins_600SemiBold",
    color: "#2e335a",
    marginTop: 2,
    textAlign: "center",
  },
  buttonWrapper: {
    marginTop: 20,
    borderRadius: 30,
    overflow: "hidden",
    backgroundColor:"white"
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "#2e335a",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
  },
});
