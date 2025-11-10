import React, {useState, useEffect, createRef} from 'react'
import {SafeAreaView, FlatList, View} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import CMNavigationProps from '../navigation/CMNavigationProps'
import CMCommonStyles from '../styles/CMCommonStyles'
import CMConstants from '../CMConstants'
import CMPlayerCell from '../components/CMPlayerCell'

const CMPlayersScreen = ({navigation, route}: CMNavigationProps) => {
	const insets = useSafeAreaInsets()

	const themeMode = CMConstants.themeMode.light

	const players = route.params.players
	const team = route.params.team

	useEffect(() => {
		navigation.setOptions({title: team.name})
	}, [])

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
							navigation.navigate(CMConstants.screenName.playerDetails, {player: item})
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

export default CMPlayersScreen