import loginMock from './modules/login'


const BASE_URL = '/api/'

const mockApi =  [
	...loginMock
]


export default mockApi.map(v => ({
	...v,
	url: BASE_URL + v.url,
}))