import React, {useState} from 'react'
import {View, SafeAreaView, Text, Keyboard} from 'react-native'
import CMNavigationProps from '../navigation/CMNavigationProps'
import CMCommonStyles from '../styles/CMCommonStyles'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Ionicons from 'react-native-vector-icons/Ionicons'
import CMRipple from '../components/CMRipple'
import CMConstants from '../CMConstants'
import CMLoadingDialog from '../dialog/CMLoadingDialog'
import { TextInput } from 'react-native-gesture-handler'
import CMImagePicker from '../helper/CMImagePicker'
import CMFirebaseHelper from '../helper/CMFirebaseHelper'
import CMAlertDlgHelper from '../helper/CMAlertDlgHelper'
import CMProgressiveImage from '../components/CMProgressiveImage'

const CMEditTeamScreen = ({navigation, route}: CMNavigationProps) => {
	const [loading, setLoading] = useState(false)

	const [profileImagePath, setProfileImagePath] = useState(route.params.team.avatar ?? '')
	const [profileImageChanged, setProfileImageChanged] = useState(false)
	const [name, setName] = useState(route.params.team.name ?? '')

	const themeMode = CMConstants.themeMode.light

	const onBtnProfileImage = () => {
		CMImagePicker.showImagePicker(1, (isSuccess: boolean, response: any) => {
			if (!isSuccess) {
				return
			}

			setProfileImageChanged(true)
			setProfileImagePath(response.path)
		})
	}

	const onBtnUpdateTeam = () => {
		if (name.trim().length == 0) {
			CMAlertDlgHelper.showAlertWithOK(CMConstants.string.enterTeamName)
			return
		}
	
		const updatedTeam: {[name: string]: any} = {name: name}
		const postUpdateTeam = () => {
			CMFirebaseHelper.updateTeam(route.params.team.id, updatedTeam, (response: {[name: string]: any}) => {
				setLoading(false)
				setProfileImageChanged(false)
				CMAlertDlgHelper.showAlertWithOK(response.value)
			})
		}

		setLoading(true)
		if (profileImageChanged) {
			CMFirebaseHelper.uploadImage(profileImagePath, `team_avatar/${route.params.team.id}.jpg`)
			.then(response => {
				if (response.isSuccess) {
					updatedTeam['avatar'] = response.value
				}
				postUpdateTeam()
			})
		} else {
			postUpdateTeam()
		}
	}

	return (
		<SafeAreaView style={CMCommonStyles.bodyMain(themeMode)}>
			<CMLoadingDialog
				visible={loading}
			/>
			<KeyboardAwareScrollView
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={CMCommonStyles.body}
			>
				<View>
					<View style={{width: 180, height: 180, alignSelf: 'center', marginVertical: CMConstants.space.normal}}>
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
							containerStyle={{...CMCommonStyles.circle(CMConstants.height.icon + 8), backgroundColor: CMConstants.color.lightGrey, position: 'absolute', justifyContent: 'center', alignItems: 'center', bottom: 12, right: 12}}
							onPress={onBtnProfileImage}
						>
							<Ionicons
								name={"ellipsis-horizontal"}
								size={CMConstants.height.icon}
								color={CMConstants.color.black}
							/>
						</CMRipple>
					</View>
					<View style={{
						flexDirection: 'row',
						marginTop: CMConstants.space.smallEx
					}}>
						<Text style={CMCommonStyles.label(themeMode)}>
							Name
						</Text>
					</View>
					<TextInput
						style={[CMCommonStyles.textInput(themeMode), {marginTop: 4}]}
						defaultValue={name}
						onChangeText={text => setName(text)}
						placeholder=""
						placeholderTextColor={CMConstants.color.grey}
						autoCapitalize="none"
						autoCorrect={false}
						returnKeyType="done"
						onSubmitEditing={Keyboard.dismiss}
						underlineColorAndroid="#f000"
						submitBehavior='submit'
					/>
					<View style={{flexDirection: 'row', marginTop: CMConstants.space.normal}}>
						<CMRipple
							containerStyle={{...CMCommonStyles.buttonMain, flex: 1}}
							onPress={onBtnUpdateTeam}
						>
							<Text style={CMCommonStyles.buttonMainText}>Update</Text>
						</CMRipple>
					</View>
				</View>
			</KeyboardAwareScrollView>
		</SafeAreaView>
	)
}

const styles = {

}

export default CMEditTeamScreen
