import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AtrasoPeriodico({ onRegistrar }) {
  const [atraso, setAtraso] = useState(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const calcularDuracionMediaCiclos = (data) => {
    const inicios = data
      .filter(d => d.inicioPeriodo)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(d => new Date(d.date));

    if (inicios.length < 2) return null;

    let sumaDias = 0;
    for (let i = 1; i < inicios.length; i++) {
      sumaDias += (inicios[i] - inicios[i - 1]) / (1000 * 60 * 60 * 24);
    }

    return sumaDias / (inicios.length - 1);
  };

  const calcularAtraso = (data) => {
    const duracionMedia = calcularDuracionMediaCiclos(data);
    if (!duracionMedia) return null;

    const inicios = data.filter(d => d.inicioPeriodo).sort((a, b) => new Date(b.date) - new Date(a.date));
    if (inicios.length === 0) return null;

    const ultimaFecha = new Date(inicios[0].date);
    const fechaEsperada = new Date(ultimaFecha);
    fechaEsperada.setDate(fechaEsperada.getDate() + duracionMedia);

    const hoy = new Date();
    const diff = Math.floor((hoy - fechaEsperada) / (1000 * 60 * 60 * 24));

    return diff > 0 ? diff : 0;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stored = await AsyncStorage.getItem("periodData");
        if (stored) {
          const data = JSON.parse(stored);
          const atrasoCalculado = calcularAtraso(data);
          setAtraso(atrasoCalculado);
        } else {
          setAtraso(null);
        }
      } catch (error) {
        console.log("Error leyendo datos para atraso:", error);
        setAtraso(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (atraso !== null && atraso > 0) {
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
  }, [atraso]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando información de atraso...</Text>
      </View>
    );
  }

  if (atraso === null) {
    return (
      <View style={styles.container}>
        <Text>No hay suficientes datos para calcular el atraso.</Text>
      </View>
    );
  }

  const getColor = () => {
    if (atraso === 0) return "#000";
    if (atraso <= 3) return "#f1c40f"; // amarillo
    if (atraso <= 7) return "#e67e22"; // naranja
    return "#e74c3c"; // rojo
  };

  return (
    <View style={styles.container}>
      {atraso === 0 ? (
        <Text>El periodo está dentro del tiempo esperado, sin atraso.</Text>
      ) : (
        <>
          <Animated.Text
            style={[
              styles.daysNumber,
              { color: getColor(), opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
            ]}
          >
            {atraso}
          </Animated.Text>
          <Text style={styles.label}>días de atraso</Text>
          <TouchableOpacity style={styles.button} onPress={onRegistrar}>
            <Text style={styles.buttonText}>Registrar regla</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    padding: 20, 
    backgroundColor: "#fff", 
    borderRadius: 100, 
    borderWidth: 10, 
    borderColor: "#e1e1e1", 
    alignItems: "center", 
    justifyContent: "center", 
    margin: 10 
  },
  daysNumber: {
    fontSize: 80,
    fontWeight: "bold",
  },
  label: {
    fontSize: 20,
    color: "#444",
    marginVertical: 10,
  },
  button: {
    borderColor: "#6f4da5",
    borderWidth: 1.5,
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 30,
    marginTop: 15,
  },
  buttonText: {
    color: "#6f4da5",
    fontWeight: "bold",
    fontSize: 16,
  },
});
