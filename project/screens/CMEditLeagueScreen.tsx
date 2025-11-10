import React, { useState, useEffect } from 'react';
import { View, SafeAreaView, Text, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CMNavigationProps from '../navigation/CMNavigationProps';
import CMCommonStyles from '../styles/CMCommonStyles';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  initConnection,
  endConnection,
  flushFailedPurchasesCachedAsPendingAndroid,
  getProducts,
  Product,
  requestPurchase,
} from 'react-native-iap';
import CMRipple from '../components/CMRipple';
import CMConstants from '../CMConstants';
import CMLoadingDialog from '../dialog/CMLoadingDialog';
import { TextInput } from 'react-native-gesture-handler';
import CMImagePicker from '../helper/CMImagePicker';
import CMFirebaseHelper from '../helper/CMFirebaseHelper';
import CMAlertDlgHelper from '../helper/CMAlertDlgHelper';
import CMUtils from '../utils/CMUtils';
import { getAuth } from '@react-native-firebase/auth';
import CMGlobal from '../CMGlobal';
import CMProgressiveImage from '../components/CMProgressiveImage';

const CMEditLeagueScreen = ({ navigation, route }: CMNavigationProps) => {
  const [loading, setLoading] = useState(false);

  const insets = useSafeAreaInsets();

  const [profileImagePath, setProfileImagePath] = useState(
    route.params.league?.avatar ?? '',
  );
  const [profileImageChanged, setProfileImageChanged] = useState(false);
  const [name, setName] = useState(route.params.league?.name ?? '');
  const [maxTeamSize, setMaxTeamSize] = useState(
    route.params.league?.maxTeamSize ?? '',
  );
  const [inviteId, setInviteId] = useState(route.params.league?.inviteId ?? '');
  const [createLabel, setCreateLabel] = useState('Create League');
  const [promoCode, setPromoCode] = useState('');

  const [productIndex, setProductIndex] = useState(0);

  const productIds = [
    'league.max.team4',
    'league.max.team9',
    'league.max.team10',
  ];
  const [connection, setConnection] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const themeMode = CMConstants.themeMode.light;

  useEffect(() => {
    if (!route.params.isEdit) {
      navigation.setOptions({ title: 'Create League' });
    }

    if (CMUtils.isIOS) {
      initializeIAP();

      return () => {
        endConnection();
      };
    }
  }, []);

  useEffect(() => {
    const size = parseInt(maxTeamSize);
    if (size >= 1) {
      if (size <= 4) {
        setProductIndex(0);
        setCreateLabel(`Create League $6.99`);
      } else if (size <= 9) {
        setProductIndex(1);
        setCreateLabel(`Create League $12.99`);
      } else {
        setProductIndex(2);
        setCreateLabel(`Create League $17.99`);
      }
    } else {
      setCreateLabel(`Create League`);
    }
  }, [maxTeamSize]);

  useEffect(() => {
    if (connection) {
      getPurchaseInfo();
    }
  }, [connection]);

  const getPurchaseInfo = async () => {
    try {
      const productsInfo = await getProducts({ skus: productIds });
      setProducts(productsInfo);
      console.log(productsInfo);
    } catch (error) {
      console.error('Error fetching products: ', error);
    }
  };

  const onPurchase = async (sku: Product, callback: Function) => {
    try {
      const purchaseData = await requestPurchase({
        sku: sku?.productId,
        andDangerouslyFinishTransactionAutomaticallyIOS: false,
        skus: productIds, // Array of all the IAP
      });
      callback(true, 'Paid successfully!');
    } catch (error) {
      callback(false, 'Failed to pay.');
    }
  };

  const initializeIAP = async () => {
    try {
      await initConnection().then(async (value: boolean) => {
        setConnection(value);
        CMUtils.isAndroid &&
          (await flushFailedPurchasesCachedAsPendingAndroid());
      });
    } catch (error) {
      console.error('Error initializing IAP: ', error);
    }
  };

  const onBtnProfileImage = () => {
    CMImagePicker.showImagePicker(1, (isSuccess: boolean, response: any) => {
      if (!isSuccess) {
        return;
      }

      setProfileImageChanged(true);
      setProfileImagePath(response.path);
    });
  };

  const onBtnCreateLeague = () => {
    if (name.trim().length == 0) {
      CMAlertDlgHelper.showAlertWithOK(CMConstants.string.enterLeagueName);
      return;
    }
    const size = parseInt(maxTeamSize);
    if (!CMUtils.isNumeric(size)) {
      CMAlertDlgHelper.showAlertWithOK('Please enter a valid max team size.');
      return;
    }
    if (size < 2) {
      CMAlertDlgHelper.showAlertWithOK('Max team size should be minimum 2.');
      return;
    }
    if (inviteId.trim().length == 0) {
      CMAlertDlgHelper.showAlertWithOK('Please enter invite code.');
      return;
    }

    const leagueId = CMFirebaseHelper.getNewDocumentId(
      CMConstants.collectionName.league,
    );
    const updatedLeague: { [name: string]: any } = {
      id: leagueId,
      adminId: getAuth().currentUser?.uid,
      name: name,
      maxTeamSize: size,
      inviteId: inviteId,
      teamsId: [CMGlobal.user.teamId],
    };

    const postUploadImage = () => {
      CMFirebaseHelper.createLeague(
        leagueId,
        updatedLeague,
        (response: { [name: string]: any }) => {
          setLoading(false);
          setProfileImageChanged(false);
          if (response.isSuccess) {
            CMAlertDlgHelper.showAlertWithOK(response.value, () => {
              navigation.pop();
            });
          } else {
            CMAlertDlgHelper.showAlertWithOK(response.value);
          }
        },
      );
    };

    const postPurchase = () => {
      setLoading(true);
      if (profileImageChanged) {
        CMFirebaseHelper.uploadImage(
          profileImagePath,
          `league_avatar/${leagueId}.jpg`,
        ).then(response => {
          if (response.isSuccess) {
            updatedLeague['avatar'] = response.value;
          }
          postUploadImage();
        });
      } else {
        postUploadImage();
      }
    };

    if (promoCode.trim().length > 0) {
      setLoading(true);
      CMFirebaseHelper.getPromoCodes(
        promoCode,
        (response: { [name: string]: any }) => {
          if (response.isSuccess) {
            CMFirebaseHelper.updatePromoCode(
              response.value[0].id,
              { usedBy: getAuth().currentUser?.uid },
              (response: { [name: string]: any }) => {
                setLoading(false);
                if (response.isSuccess) {
                  postPurchase();
                } else {
                  CMAlertDlgHelper.showAlertWithOK(
                    'Failed to update promo code.',
                  );
                }
              },
            );
          } else {
            setLoading(false);
            CMAlertDlgHelper.showAlertWithOK(response.value);
          }
        },
      );
    } else {
      // if (products.length > 0) {
      // 	onPurchase(products[productIndex], (response: {[name: string]: any}) => {
      // 		if (response.isSuccess) {
      // 			postPurchase()
      // 		}
      // 	})
      // } else {
      // 	CMAlertDlgHelper.showAlertWithOK('Failed to create league.')
      // }
      postPurchase();
    }
  };

  return (
    <SafeAreaView style={CMCommonStyles.bodyMain(themeMode)}>
      <CMLoadingDialog visible={loading} />
      <KeyboardAwareScrollView
        style={{ marginBottom: insets.bottom }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={CMCommonStyles.body}
      >
        <View>
          <View
            style={{
              width: 180,
              height: 180,
              alignSelf: 'center',
              marginVertical: CMConstants.space.normal,
            }}
          >
            <CMRipple
              containerStyle={CMCommonStyles.profileImageContainer(180)}
              onPress={onBtnProfileImage}
            >
              <CMProgressiveImage
                style={CMCommonStyles.profileImage}
                imgURL={profileImagePath}
              />
            </CMRipple>
            <CMRipple
              containerStyle={{
                ...CMCommonStyles.circle(CMConstants.height.icon + 8),
                backgroundColor: CMConstants.color.lightGrey,
                position: 'absolute',
                justifyContent: 'center',
                alignItems: 'center',
                bottom: 12,
                right: 12,
              }}
              onPress={onBtnProfileImage}
            >
              <Ionicons
                name={'ellipsis-horizontal'}
                size={CMConstants.height.icon}
                color={CMConstants.color.black}
              />
            </CMRipple>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Name</Text>
          </View>
          <TextInput
            style={[CMCommonStyles.textInput(themeMode), { marginTop: 4 }]}
            defaultValue={name}
            onChangeText={text => setName(text)}
            placeholder=""
            placeholderTextColor={CMConstants.color.grey}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="#f000"
            submitBehavior="submit"
          />
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Max Team Size</Text>
          </View>
          <TextInput
            style={[CMCommonStyles.textInput(themeMode), { marginTop: 4 }]}
            defaultValue={maxTeamSize}
            onChangeText={text => setMaxTeamSize(text)}
            placeholder=""
            placeholderTextColor={CMConstants.color.grey}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="#f000"
            submitBehavior="submit"
          />
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Invite Code</Text>
          </View>
          <TextInput
            style={[CMCommonStyles.textInput(themeMode), { marginTop: 4 }]}
            defaultValue={inviteId}
            onChangeText={text => setInviteId(text)}
            placeholder=""
            placeholderTextColor={CMConstants.color.grey}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="#f000"
            submitBehavior="submit"
          />
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.normal,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Promo Code</Text>
          </View>
          <TextInput
            style={[CMCommonStyles.textInput(themeMode), { marginTop: 4 }]}
            defaultValue={promoCode}
            onChangeText={text => setPromoCode(text)}
            placeholder=""
            placeholderTextColor={CMConstants.color.grey}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="#f000"
            submitBehavior="submit"
          />
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.normal,
            }}
          >
            <CMRipple
              containerStyle={{ ...CMCommonStyles.buttonMain, flex: 1 }}
              onPress={onBtnCreateLeague}
            >
              <Text style={CMCommonStyles.buttonMainText}>{createLabel}</Text>
            </CMRipple>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = {};

export default CMEditLeagueScreen;
