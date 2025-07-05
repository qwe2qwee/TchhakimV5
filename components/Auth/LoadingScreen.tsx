import { StatusBar } from "expo-status-bar";
import React from "react";
import { Image, StyleSheet, View } from "react-native";
import * as Animatable from "react-native-animatable";

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/splash.png")}
        style={styles.backgroundImage}
        resizeMode="contain"
      />

      <Animatable.View
        animation="rotate"
        iterationCount="infinite"
        duration={6000}
        easing="linear"
        style={styles.logoContainer}
      >
        <Image
          source={require("../../assets/images/ss.png")}
          resizeMode="contain"
          style={styles.logo}
        />
      </Animatable.View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FF6E4E", // bg-primary (تأكد من اللون الأساسي)
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  logoContainer: {
    position: "absolute",
    bottom: 160,
    width: 64,
    height: 64,
  },
  logo: {
    width: 64,
    height: 64,
  },
});
