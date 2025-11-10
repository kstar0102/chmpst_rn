import React, {useState, useEffect, useLayoutEffect} from 'react'
import {SafeAreaView, FlatList, View} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'
import CMNavigationProps from '../navigation/CMNavigationProps'
import CMCommonStyles from '../styles/CMCommonStyles'
import CMConstants from '../CMConstants'
import CMPlayerCell from '../components/CMPlayerCell'
import CMRipple from '../components/CMRipple'
import CMFirebaseHelper from '../helper/CMFirebaseHelper'

const CMPlayersOfTeamScreen = ({navigation, route}: CMNavigationProps) => {
	const [players, setPlayers] = useState<{[name: string]: any}[]>(route.params.players)

	const insets = useSafeAreaInsets()

	const themeMode = CMConstants.themeMode.light

	const team = route.params.team

	useEffect(() => {
		navigation.setOptions({title: team.name})

		navigation.addListener('focus', () => {
			CMFirebaseHelper.getPlayers([team.id], (response: {[name: string]: any}) => {
				if (response.isSuccess) {
					setPlayers(response.value)
				}
			})
		})

		return () => {
			navigation.removeListener('focus')
		}
	}, [])

	useLayoutEffect(() => {
		navigation.setOptions({
			headerRight: () => (
				<View style={{flexDirection: 'row', marginRight: CMConstants.space.small}}>
					<CMRipple
						containerStyle={{...CMCommonStyles.circle(CMConstants.height.iconBig), justifyContent: 'center', alignItems: 'center'}}
						onPress={() => {
							navigation.navigate(CMConstants.screenName.editPlayer, {isEdit: false, team: team, player: {}})
						}}
					>
						<Ionicons
							name={"add-outline"}
							size={CMConstants.height.icon}
							color={CMConstants.color.black}
						/>
					</CMRipple>
				</View>
			),
		})
	}, [route, navigation])

	return (
		<SafeAreaView style={CMCommonStyles.bodyMain(themeMode)}>
			<FlatList
				style={{flex: 0, marginHorizontal: CMConstants.space.small, marginTop: CMConstants.space.small, marginBottom: insets.bottom}}
				initialNumToRender={players.length}
				data={players}
				renderItem={({ item, separators }) => (
					<CMPlayerCell
						player={item}
						onPress={() => {
							navigation.navigate(CMConstants.screenName.editPlayer, {isEdit: true, team: team, player: item})
						}}
					/>
				)}
				ItemSeparatorComponent={({ highlighted }) => (
					<View style={{height: CMConstants.space.smallEx}} />
				)}
			/>
		</SafeAreaView>
	)
}

const styles = {

}

export default CMPlayersOfTeamScreen