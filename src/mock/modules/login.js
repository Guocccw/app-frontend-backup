export default [
    {
      url: '/user/login',
      method: 'post',
      response: ({ body }) => {
        return {
          code: 0,
          message: 'ok',
          data: null,
        }
      },
    },
  ]