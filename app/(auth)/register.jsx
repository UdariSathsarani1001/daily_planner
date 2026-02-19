import { useState } from 'react'
import { StyleSheet, TextInput, Keyboard, TouchableWithoutFeedback } from 'react-native'
import { Link } from 'expo-router'
import { Colors } from '../../constants/Colors'

// themed components
import ThemedView from '../../components/ThemedView'
import ThemedText from '../../components/ThemedText'
import Spacer from '../../components/Spacer'
import ThemedButton from '../../components/ThemedButton'
import ThemedTextInput from '../../components/ThemedTextInput'
import useUser from '../../hooks/useUser'


const register = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)

    const { register } = useUser()

    const handleSubmit = async () => {
        setError(null);
        try {
            await register(email, password);
        } catch (error) {
            setError(error.message);
        }

    }
    return (
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
            <ThemedView style={styles.container}>
                <Spacer />
                <ThemedText title style={styles.title}>Register for an account</ThemedText>

                <Spacer />

                <ThemedTextInput
                    style={{ width: '80%', marginBottom: 20 }}
                    placeholder="Email"
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    value={email}
                />
                <ThemedTextInput
                    style={{ width: '80%', marginBottom: 20 }}
                    placeholder="Password"
                    secureTextEntry={true}
                    onChangeText={setPassword}
                    value={password}
                />

                <ThemedButton onPress={handleSubmit} style={styles.button}>
                    <ThemedText style={{ textAlign: 'center', color: 'white' }}>
                        Register
                    </ThemedText>
                </ThemedButton>

                {error && (
                    <>
                        <Spacer />
                        <ThemedText style={styles.error}>
                            {error}
                        </ThemedText>
                        <Spacer />
                    </>
                )}

                <Link href="/login" style={styles.link}>
                    <ThemedText style={{ textAlign: 'center' }}>
                        Already have an account? Login
                    </ThemedText>
                </Link>
            </ThemedView>
        </TouchableWithoutFeedback>
    )
}

export default register

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '600',
    },
    link: {
        marginVertical: 20,
        borderBottomWidth: 1,
    },
    button: {
        backgroundColor: Colors.primary,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
    },
    pressed: {
        backgroundColor: Colors.primaryDark,
        opacity: 0.7,
    },
    error: {
        color: Colors.warning,
        padding: 10,
        backgroundColor: "rgba(255, 0, 0, 0.1)",
        borderRadius: 5,
        borderWidth: 1,
        borderColor: Colors.warning,
        textAlign: 'center',
        marginHorizontal: 10,
    }
})