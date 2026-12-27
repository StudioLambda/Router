import { type MiddlewareProps } from '@studiolambda/router/react'

export const Layout = ({ children }: MiddlewareProps) => <main>{children}</main>
export const Home = () => <h1>Stations</h1>
export const Station = () => <h1>Station</h1>
export const Account = () => <h1>Account</h1>
export const Bill = () => <h1>Bill</h1>
