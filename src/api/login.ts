import apiClient from './client';


export const login = async (phone: string, code: string) => {
  const response = await apiClient.post('/sms/login', { phone, code });
  return response.data;
};

export const sendCode = async (phone: string) => {
  const response = await apiClient.post('/sms/send', { phone });
  return response;
};


// 微信小程序手机号授权登录
// export const wechatPhoneLogin = async (
//   payload: WechatPhoneLoginRequest
// ): Promise<WechatPhoneLoginResponse> => {
//   const response = await apiClient.post<WechatPhoneLoginResponse>(
//     '/wechat/miniapp/phone-login',
//     payload,
//     {
//       useAuth: false,
//     }
//   );
//   return response;
// };