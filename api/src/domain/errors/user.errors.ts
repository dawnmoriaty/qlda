import { AppError } from "@api/utils/errors";

export const ErrNameAtLeast2Chars = AppError.from(
  new Error("Name must be at least 2 characters"),
  400
);

export const ErrNameRequired = AppError.from(new Error("Name is required"), 400);

export const ErrEmailInvalid = AppError.from(new Error("Email is invalid"), 400);

export const ErrEmailRequired = AppError.from(new Error("Email is required"), 400);

export const ErrUsernameInvalid = AppError.from(
  new Error("Username must contain only letters, numbers and underscore (_)"),
  400
);

export const ErrUsernameRequired = AppError.from(new Error("Username is required"), 400);

export const ErrUsernameExisted = AppError.from(new Error("Username is already existed"), 400);

export const ErrPasswordAtLeast6Chars = AppError.from(
  new Error("Password must be at least 6 characters"),
  400
);

export const ErrPasswordRequired = AppError.from(new Error("Password is required"), 400);

export const ErrPasswordMismatch = AppError.from(
  new Error("Password confirmation does not match"),
  400
);

export const ErrRoleInvalid = AppError.from(new Error("Role is invalid"), 400);

export const ErrStatusInvalid = AppError.from(new Error("Status is invalid"), 400);

export const ErrAvatarInvalidUrl = AppError.from(new Error("Avatar must be a valid URL"), 400);

export const ErrPhoneInvalid = AppError.from(new Error("Phone number is invalid"), 400);

export const ErrUserInactivated = AppError.from(new Error("User is inactivated or banned"), 403);

export const ErrInvalidUsernameAndPassword = AppError.from(
  new Error("Invalid username and password"),
  401
);

export const ErrInvalidToken = AppError.from(new Error("Invalid token"), 401);

export const ErrTokenExpired = AppError.from(new Error("Token expired"), 401);

export const ErrEmailNotVerified = AppError.from(new Error("Email has not been verified"), 403);

export const ErrFieldRequired = (fieldName: string) =>
  AppError.from(new Error(`${fieldName} is required`), 400);

export const ErrFieldTooLong = (fieldName: string, max: number) =>
  AppError.from(new Error(`${fieldName} must be at most ${max} characters`), 400);

export const ErrFieldTooShort = (fieldName: string, min: number) =>
  AppError.from(new Error(`${fieldName} must be at least ${min} characters`), 400);

export const ErrUnauthorizedAccess = AppError.from(new Error("Unauthorized access"), 401);
