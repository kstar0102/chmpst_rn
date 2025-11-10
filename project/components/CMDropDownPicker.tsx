import React from 'react'
import DropDownPicker from 'react-native-dropdown-picker'
import CMConstants from '../CMConstants'
import CMUtils from '../utils/CMUtils'

const CMDropDownPicker = (props: any) => {
    const { isOpened, themeMode, defaultStyle, defaultDropDownContainerStyle, defaultContainerStyle = {}, fontSize = CMConstants.fontSize.normal } = props
    
    return (
        <DropDownPicker
            {...props}
            autoScroll={true}
            style={[{zIndex: isOpened === true ? 10 : 0, backgroundColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.white : CMConstants.color.darkGrey, borderColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.lightGrey : CMConstants.color.grey}, defaultStyle]}
            dropDownContainerStyle={[{backgroundColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.white : CMConstants.color.darkGrey, borderColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.lightGrey : CMConstants.color.grey}, defaultDropDownContainerStyle]}
            textStyle={{color: CMUtils.isLightMode(themeMode) ? CMConstants.color.black : CMConstants.color.white, fontFamily: CMConstants.font.regular, fontSize: fontSize}}
            arrowIconStyle={{tintColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.black : CMConstants.color.white}}
            tickIconStyle={{tintColor: CMConstants.color.denim}}
            selectedItemLabelStyle={{color: CMConstants.color.denim, fontWeight: '600'}}
            containerStyle={[defaultContainerStyle, CMUtils.isIOS ? {zIndex: isOpened === true ? 10000 : 0} : {}]}
            listMessageTextStyle={{color: CMConstants.color.lightGrey}}
            listMode='SCROLLVIEW'
            scrollViewProps={{nestedScrollEnabled: true}}
            searchTextInputStyle={{color: CMUtils.isLightMode(themeMode) ? CMConstants.color.black : CMConstants.color.white, borderColor: CMUtils.isLightMode(themeMode) ? CMConstants.color.black : CMConstants.color.white}}
        />
    )
}

export default CMDropDownPicker