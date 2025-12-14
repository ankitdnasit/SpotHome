import { useState } from 'react'
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker'
import { Platform, Alert } from 'react-native'

interface ImagePickerOptions {
  mediaType?: MediaType
  quality?: number
  maxWidth?: number
  maxHeight?: number
  allowsMultiple?: boolean
}

export function useImagePicker() {
  const [loading, setLoading] = useState(false)

  const pickImage = (options: ImagePickerOptions = {}): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      setLoading(true)
      launchImageLibrary(
        {
          mediaType: options.mediaType || 'photo',
          quality: options.quality || 0.8,
          maxWidth: options.maxWidth || 1920,
          maxHeight: options.maxHeight || 1920,
          selectionLimit: options.allowsMultiple ? 10 : 1,
        },
        (response: ImagePickerResponse) => {
          setLoading(false)
          if (response.didCancel) {
            reject(new Error('User cancelled'))
            return
          }
          if (response.errorCode) {
            reject(new Error(response.errorMessage || 'Image picker error'))
            return
          }
          if (response.assets && response.assets.length > 0) {
            const uris = response.assets.map((asset) => asset.uri || '').filter(Boolean)
            resolve(uris)
          } else {
            reject(new Error('No image selected'))
          }
        }
      )
    })
  }

  return { pickImage, loading }
}

