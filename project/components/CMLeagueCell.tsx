import React from 'react'
import { View, StyleSheet, Text } from 'react-native'
import CMConstants from '../CMConstants'
import CMRipple from './CMRipple'
import CMCommonStyles from '../styles/CMCommonStyles'
import CMProfileImage from './CMProfileImage'

const CMLeagueCell = (props: any) => {
	const themeMode = CMConstants.themeMode.light

	const { league = {} } = props

	return (
		<CMRipple
			containerStyle={styles.cell}
			onPress={() => {props.onPress()}}
		>
			<CMProfileImage
				radius={80}
				imgURL={league.avatar}
			/>
			<View
				style={{flex: 1, marginLeft: CMConstants.space.smallEx}}
			>
				<Text
					style={CMCommonStyles.title(themeMode)}
					numberOfLines={1}
				>
					{league.name}
				</Text>
				<Text
					style={{...CMCommonStyles.label(themeMode), marginTop: 5}}
					numberOfLines={1}
				>
					{league.teamsId.length}{league.teamsId.length >= 2 ? ' Teams' : ' Team'}
				</Text>
			</View>
		</CMRipple>
	)
}

const styles = StyleSheet.create({
	cell: {
		padding: CMConstants.space.smallEx,
		alignItems: 'center',
		flexDirection: 'row',
		backgroundColor: CMConstants.color.lightGrey1,
		borderWidth: 1,
		borderRadius: CMConstants.radius.normal,
		borderColor: CMConstants.color.lightGrey,
		overflow: 'hidden'
	}
})

export default CMLeagueCell