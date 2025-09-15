import { FlatList, StyleSheet, View } from "react-native";
import { getColumnCount, wp } from "../helpers/common";
import ImageCard from "./imageCard";

const ImageGrid = ({ images, onPress }) => {
  // Added onPress prop
  const columns = getColumnCount();

  const formatData = (data, numColumns) => {
    const numberOfFullRows = Math.floor(data.length / numColumns);
    let numElementsLastRow = data.length - numberOfFullRows * numColumns;
    while (numElementsLastRow !== numColumns && numElementsLastRow !== 0) {
      data.push(null);
      numElementsLastRow++;
    }
    return data;
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={formatData(images, columns)}
        numColumns={columns}
        contentContainerStyle={styles.listContainerStyle}
        renderItem={({ item, index }) =>
          item ? (
            <ImageCard
              resizeMode="cover"
              item={item}
              columns={columns}
              index={index}
              onPress={onPress} // Pass the onPress handler
            />
          ) : (
            <View style={{ flex: 1 }} />
          )
        }
        keyExtractor={(item, index) => item?.id || String(index)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 3,
    width: wp(100),
  },
  listContainerStyle: {
    paddingHorizontal: wp(1),
  },
});

export default ImageGrid;
