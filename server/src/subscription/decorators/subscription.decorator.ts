import { SetMetadata } from '@nestjs/common';

export const REQUIRED_ACTION = 'required_action';
export const REQUIRED_FEATURE = 'required_feature';

export const RequireSubscriptionAction = (action: string) =>
  SetMetadata(REQUIRED_ACTION, action);

export const RequireFeature = (feature: string) =>
  SetMetadata(REQUIRED_FEATURE, feature);
