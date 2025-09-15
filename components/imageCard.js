import { Image } from "expo-image";
import { Pressable, StyleSheet } from "react-native";
import { theme } from "../constants/theme";
import { getImageSize, wp } from "../helpers/common";

const ImageCard = ({ item, index, columns, onPress }) => { // Added onPress prop
  const isLastInRow = (index) => {
    return (index + 1) % columns === 0;
  };

  const getImageHeight = (item) => {
    let { imageHeight: height, imageWidth: width } = item;
    return { height: getImageSize(height, width) };
  };

  return (
    <Pressable
      onPress={() => onPress(item)} // Pass the item when pressed
      style={[
        styles.imageWrapper,
        !isLastInRow(index) && styles.spacing,
        { width: wp(100 / columns) - wp(4) + wp(2 / columns) },
      ]}
    >
      <Image
        style={[styles.image, getImageHeight(item)]}
        source={item?.webformatURL}
        transition={100}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  image: {
    height: 300, // Default height, will be overridden by getImageHeight
    width: "100%",
  },
  imageWrapper: {
    backgroundColor: theme.colors.grayBG,
    borderRadius: theme.radius.xl,
    borderCurve: "continuous",
    overflow: "hidden",
    marginBottom: wp(2),
  },
  spacing: {
    marginRight: wp(2),
  },
});

export default ImageCard;