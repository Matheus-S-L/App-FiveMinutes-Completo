import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from '../../../Styles/AllStyles';

export default function TimerScreen({ navigation }) {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  // Lógica do cronômetro
  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  // Formata os segundos para 00:00:00
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [hrs, mins, secs]
      .map((val) => (val < 10 ? `0${val}` : val))
      .join(':');
  };

  const handleReset = () => {
    setIsActive(false);
    setSeconds(0);
  };

  return (
    <SafeAreaView style={[styles.container, stylesTimer.safeArea]}>
      <View style={styles.header} />

      <View style={stylesTimer.contentContainer}>
        {/* Topo com botão de voltar e título */}
        <View style={stylesTimer.topBar}>
          <TouchableOpacity 
            onPress={() => navigation?.goBack()}
            style={stylesTimer.backButton}
          >
            <Ionicons name="arrow-back" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>5minutes.</Text>
        </View>

        {/* Bloco central do Timer */}
        <View style={stylesTimer.centerContent}>
          <View style={stylesTimer.titleSection}>
            <Text style={[styles.subText, { color: '#7A7A7A', letterSpacing: 1 }]}>
              TIMER
            </Text>
            <View style={stylesTimer.divider} />
          </View>

          {/* Ilustração do Tomate */}
          <View style={stylesTimer.tomatoWrapper}>
            <View style={stylesTimer.leavesContainer}>
              <View style={[stylesTimer.leaf, stylesTimer.leafLeft]} />
              <View style={[stylesTimer.leaf, stylesTimer.leafRight]} />
            </View>

            <View style={stylesTimer.tomatoCircle}>
              <Text style={[styles.subText, { color: '#7A7A7A', fontSize: 32, fontWeight: 'bold' }]}>
                {formatTime(seconds)}
              </Text>
            </View>
          </View>

          {/* Botões dinâmicos */}
          <View style={stylesTimer.buttonContainer}>
            {!isActive && seconds === 0 ? (
              <TouchableOpacity
                style={styles.button}
                onPress={() => setIsActive(true)}
              >
                <Text style={styles.text}>Começar</Text>
              </TouchableOpacity>
            ) : (
              <View style={stylesTimer.buttonRow}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleReset}
                >
                  <Text style={styles.text}>Reiniciar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => setIsActive(!isActive)}
                >
                  <Text style={styles.text}>{isActive ? 'Pausar' : 'Continuar'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.footer} />
    </SafeAreaView>
  );
}

const stylesTimer = StyleSheet.create({
  safeArea: {
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20, // Puxa o conteúdo um pouco para cima para centralizar melhor
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  divider: {
    width: 120,
    height: 1.5,
    backgroundColor: '#7A7A7A',
    marginTop: 4,
  },
  tomatoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 35,
  },
  leavesContainer: {
    flexDirection: 'row',
    marginBottom: -12,
    zIndex: 1,
  },
  leaf: {
    width: 55,
    height: 24,
    backgroundColor: '#00B050',
    borderColor: '#006622',
    borderWidth: 1,
    borderTopLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  leafLeft: {
    transform: [{ rotate: '-18deg' }],
    marginRight: -6,
  },
  leafRight: {
    transform: [{ rotate: '18deg' }, { scaleX: -1 }],
    marginLeft: -6,
  },
  tomatoCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 3,
    borderColor: '#CC0000',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    width: '100%',
  },
});