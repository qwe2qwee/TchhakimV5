import { StyleSheet } from "react-native";

export const Onboardingstyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAFAFA",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#707070",
    marginHorizontal: 3,
  },
  activeDot: {
    width: 20,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF6E4E",
  },
  paginationStyle: {
    bottom: 120,
  },
  slideContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  skipButton: {
    width: "100%",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 20,
  },
  skipText: {
    fontSize: 18,
    color: "#FF6E4E",
  },
  iconContainer: {
    width: "100%",
    height: 280,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  mainIconBg: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  mainIcon: {
    fontSize: 60,
  },
  secondaryIconContainer: {
    position: "absolute",
    bottom: 16,
    right: "50%",
    transform: [{ translateX: 24 }],
  },
  secondaryIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  secondaryIcon: {
    fontSize: 24,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 32,
    color: "#010035",
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    color: "#707070",
  },
  buttonContainer: {
    width: "100%",
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  button: {
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#FF6E4E",
  },
});
