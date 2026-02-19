import { Image, useColorScheme, ImageSourcePropType } from 'react-native'

import DarkLogo from '../assets/img/logo_dark.png'
import LightLogo from '../assets/img/logo.png'

const ThemedLogo = ({...props}) => {
    const colorScheme = useColorScheme()

    const logo = colorScheme === 'dark' ? DarkLogo : LightLogo
  
  return (
    <Image
      source={logo}
      {...props}
    />
  )
}

export default ThemedLogo