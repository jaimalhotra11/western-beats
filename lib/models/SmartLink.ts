import mongoose, { Schema, Document } from 'mongoose'

import { type SmartLinkPlatform } from '@/lib/smartLinkPlatforms'
export { SMART_LINK_PLATFORMS, validPlatformUrl, type SmartLinkPlatform } from '@/lib/smartLinkPlatforms'

export interface ISmartLink extends Document {
  slug: string
  title: string
  artistName: string
  artworkUrl: string
  links: Partial<Record<SmartLinkPlatform, string>>
  ownerEmail: string
  views: number
  clicks: Partial<Record<SmartLinkPlatform, number>>
  createdAt: Date
}

const SmartLinkSchema = new Schema<ISmartLink>({
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, maxlength: 120 },
  artistName: { type: String, required: true, maxlength: 120 },
  artworkUrl: { type: String, default: '' },
  links: { type: Schema.Types.Mixed, default: {} },
  ownerEmail: { type: String, required: true, lowercase: true, index: true },
  views: { type: Number, default: 0 },
  clicks: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
})

export const SmartLink = mongoose.models.SmartLink || mongoose.model<ISmartLink>('SmartLink', SmartLinkSchema)
