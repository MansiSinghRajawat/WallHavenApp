import { Feather, FontAwesome6, Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import ActionSheet from "react-native-actions-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiCall } from "../../api";
import Categories from "../../components/categories";
import ImageGrid from "../../components/imageGrid";
import { theme } from "../../constants/theme";
import { hp, wp } from "../../helpers/common";

const HomeScreen = () => {
  const { top } = useSafeAreaInsets();
  const paddingTop = top > 0 ? top + 10 : 30;
  const [search, setSearch] = useState("");
  const [images, setImages] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const searchInputRef = useRef(null);
  const actionSheetRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async (params = { page: 1 }, append = false) => {
    setLoading(true);
    let res = await apiCall(params);
    setLoading(false);
    if (res.success && res?.data?.hits) {
      if (append) {
        setImages([...images, ...res.data.hits]);
      } else {
        setImages([...res.data.hits]);
      }
    }
  };

  const handleChangeCategory = (cat) => {
    setActiveCategory(cat);
    if (cat) {
      fetchImages({ category: cat });
    } else {
      fetchImages();
    }
  };

  const handleSearch = () => {
    if (search.trim()) {
      fetchImages({ q: search.trim() });
    } else {
      if (activeCategory) {
        fetchImages({ category: activeCategory });
      } else {
        fetchImages();
      }
    }
  };

  const handleClearSearch = () => {
    setSearch("");
    if (activeCategory) {
      fetchImages({ category: activeCategory });
    } else {
      fetchImages();
    }
    searchInputRef.current.clear();
  };

  const handleImagePress = (image) => {
    setSelectedImage(image);
    actionSheetRef.current?.show();
  };

  const requestMediaLibraryPermissions = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: "Storage Permission",
          message: "This app needs access to your storage to save images.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else { // iOS does not require explicit WRITE_EXTERNAL_STORAGE for saving to Photos
      const { status } = await MediaLibrary.requestPermissionsAsync();
      return status === 'granted';
    }
  };


  const downloadImage = async () => {
    if (!selectedImage) {
      Alert.alert("Error", "No image selected for download.");
      return;
    }

    actionSheetRef.current?.hide();
    setLoading(true);

    try {
      const hasPermission = await requestMediaLibraryPermissions();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Cannot save image without media library permissions.');
        return;
      }

      // Ensure the URL is valid
      const imageUrl = selectedImage.largeImageURL || selectedImage.webformatURL;
      if (!imageUrl) {
        throw new Error("Invalid image URL.");
      }

      // Generate a unique filename
      const filename = `${FileSystem.documentDirectory}${Date.now()}-${selectedImage.id}.jpg`;

      console.log('Attempting to download from:', imageUrl);
      console.log('Saving to:', filename);

      const { uri: downloadedUri } = await FileSystem.downloadAsync(
        imageUrl,
        filename
      );

      console.log('Download complete, URI:', downloadedUri);

      const asset = await MediaLibrary.createAssetAsync(downloadedUri);
      if (asset) {
        Alert.alert("Success", "Image saved to gallery!");
      } else {
        Alert.alert("Error", "Failed to create asset in gallery.");
      }
    } catch (error) {
      console.error("Download error:", error);
      Alert.alert("Error", `Failed to download image: ${error.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  const shareImage = async () => {
    if (!selectedImage) {
      Alert.alert("Error", "No image selected for sharing.");
      return;
    }

    actionSheetRef.current?.hide();
    setLoading(true);

    try {
      const imageUrl = selectedImage.largeImageURL || selectedImage.webformatURL;
      if (!imageUrl) {
        throw new Error("Invalid image URL for sharing.");
      }

      const filename = `${FileSystem.cacheDirectory}${Date.now()}-${selectedImage.id}.jpg`;
      const { uri: downloadedUri } = await FileSystem.downloadAsync(
        imageUrl,
        filename
      );

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing Unavailable', 'Sharing is not available on this device.');
        return;
      }

      await Sharing.shareAsync(downloadedUri);
    } catch (error) {
      console.error("Share error:", error);
      Alert.alert("Error", `Failed to share image: ${error.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop }]}>
      {/* header */}
      <View style={styles.header}>
        <Pressable>
          <Text style={styles.title}>WallHaven</Text>
        </Pressable>
        <Pressable>
          <FontAwesome6
            name="bars-staggered"
            size={22}
            color={theme.colors.neutral(0.7)}
          />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ gap: 15 }}>
        {/* search bar */}
        <View style={styles.searchBar}>
          <View style={styles.searchIcon}>
            <Pressable onPress={handleSearch}>
              <Feather
                name="search"
                size={24}
                color={theme.colors.neutral(0.4)}
              />
            </Pressable>
          </View>
          <TextInput
            value={search}
            onChangeText={(value) => setSearch(value)}
            ref={searchInputRef}
            placeholder="Search for photos..."
            style={styles.searchInput}
            onSubmitEditing={handleSearch}
          />
          {search && (
            <Pressable onPress={handleClearSearch} style={styles.closeIcon}>
              <Ionicons
                name="close"
                size={24}
                color={theme.colors.neutral(0.6)}
              />
            </Pressable>
          )}
        </View>
        {/*Categories  */}
        <View style={styles.categories}>
          <Categories
            activeCategory={activeCategory}
            handleChangeCategory={handleChangeCategory}
          />
        </View>

        {/* images */}
        <View>
          {images.length > 0 && <ImageGrid images={images} onPress={handleImagePress} />}
        </View>
      </ScrollView>

      {/* Loading Indicator */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.colors.neutral(0.7)} />
        </View>
      )}

      {/* Action Sheet */}
      <ActionSheet ref={actionSheetRef} containerStyle={styles.actionSheetContainer}>
        <View style={styles.actionSheetContent}>
          <Text style={styles.actionSheetTitle}>Image Options</Text>
          <Pressable onPress={downloadImage} style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Download</Text>
          </Pressable>
          <Pressable onPress={shareImage} style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Share</Text>
          </Pressable>
          <Pressable
            onPress={() => actionSheetRef.current?.hide()}
            style={[styles.actionButton, styles.cancelButton]}
          >
            <Text style={styles.actionButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </ActionSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 15,
  },
  header: {
    marginHorizontal: wp(4),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: hp(4),
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.neutral(0.9),
  },
  searchBar: {
    marginHorizontal: wp(4),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.grayBG,
    backgroundColor: theme.colors.white,
    padding: 6,
    paddingLeft: 10,
    borderRadius: theme.radius.lg,
  },
  searchIcon: {
    padding: 8,
  },
  searchInput: {
    flex: 1,
    borderRadius: theme.radius.sm,
    paddingVertical: 10,
    fontSize: hp(1.8),
  },
  closeIcon: {
    backgroundColor: theme.colors.neutral(0.1),
    padding: 8,
    borderRadius: theme.radius.sm,
  },
  actionSheetContainer: {
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    paddingBottom: hp(2),
  },
  actionSheetContent: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
  },
  actionSheetTitle: {
    fontSize: hp(2.5),
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.neutral(0.8),
    marginBottom: hp(2),
    textAlign: "center",
  },
  actionButton: {
    paddingVertical: hp(1.8),
    backgroundColor: theme.colors.neutral(0.1),
    borderRadius: theme.radius.lg,
    alignItems: "center",
    marginBottom: hp(1.5),
  },
  actionButtonText: {
    fontSize: hp(2),
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.neutral(0.8),
  },
  cancelButton: {
    backgroundColor: theme.colors.red,
    marginTop: hp(1),
  },
  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999, // Ensure it's on top of other content
  }
});

export default HomeScreen;