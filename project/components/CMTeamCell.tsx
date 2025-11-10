import React from 'react'
import { View, StyleSheet, Text } from 'react-native'
import Ionicons from 'react-native-vector-icons/Ionicons'
import CMConstants from '../CMConstants'
import CMRipple from './CMRipple'
import CMCommonStyles from '../styles/CMCommonStyles'
import CMProfileImage from './CMProfileImage'

const CMTeamCell = (props: any) => {
	const themeMode = CMConstants.themeMode.light

	const { team = {} } = props

	return (
		<CMRipple
			containerStyle={styles.cell}
			onPress={() => {props.onPress()}}
		>
			<CMProfileImage
				radius={80}
				imgURL={team.avatar}
			/>
			<View
				style={{flex: 1, marginLeft: CMConstants.space.smallEx}}
			>
				<Text
					style={CMCommonStyles.title(themeMode)}
					numberOfLines={1}
				>
					{team.name}
				</Text>
			</View>
			<Ionicons
				name={'chevron-forward-outline'}
				size={CMConstants.height.icon}
				color={CMConstants.color.black}
			/>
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

export default CMTeamCell