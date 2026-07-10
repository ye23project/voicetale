# React + TypeScript 핵심 개념 정리

## 1. Generic

Generic은 객체 데이터 자체가 아니라, 타입을 나중에 넣을 수 있게 만드는 TypeScript 문법이다.

예를 들어 API 응답 타입이 매번 다를 수 있다면 이렇게 만들 수 있다.

```ts
type ApiResponse<T> = {
  data: T
  message: string
  success: boolean
}
```

`T`는 아직 정해지지 않은 타입이다. 사용할 때 타입을 넣는다.

```ts
type Store = {
  id: string
  name: string
}

const response: ApiResponse<Store[]> = {
  data: [{ id: '1', name: '강남점' }],
  message: '성공',
  success: true
}
```

이제 `response.data`는 `Store[]`로 인식된다.

React에서는 `useState`에서도 자주 쓴다.

```tsx
const [dashboard, setDashboard] = useState<Dashboard | null>(null)
```

의미는 `dashboard` 상태가 `Dashboard` 객체이거나 `null`일 수 있다는 뜻이다.

## 2. 반응형 데이터

React에서 반응형 데이터는 값이 바뀌었을 때 화면이 다시 렌더링되는 데이터를 말한다.

대표적으로 `useState` 상태가 있다.

```tsx
const [count, setCount] = useState(0)

setCount(count + 1)
```

`count`가 바뀌면 컴포넌트가 다시 렌더링되고 화면도 바뀐다.

반대로 일반 변수는 화면을 다시 렌더링하지 않는다.

```tsx
let count = 0
count += 1
```

이 값은 바뀌어도 React가 화면을 다시 그리지 않는다.

정리하면:

```text
useState, props, zustand store 값: 화면 반영 가능
일반 let, const 변수: 값은 바뀌어도 화면 자동 갱신 안 됨
```

## 3. Props와 onClose

Props는 부모 컴포넌트가 자식 컴포넌트에게 전달하는 값이다.

`onClose`는 보통 함수 props로 많이 쓴다. 모달, 사이드바, 팝업을 닫을 때 자식이 부모에게 "닫아줘"라고 요청하는 역할이다.

```tsx
type ModalProps = {
  onClose: () => void
}

function Modal({ onClose }: ModalProps) {
  return (
    <div>
      <button onClick={onClose}>닫기</button>
    </div>
  )
}
```

부모에서는 이렇게 넘긴다.

```tsx
function Page() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>열기</button>

      {open && <Modal onClose={() => setOpen(false)} />}
    </>
  )
}
```

`onClose`는 데이터라기보다 "실행할 동작을 전달하는 props"로 이해하면 좋다.

## 4. 조건부 렌더링

조건부 렌더링은 조건에 따라 다른 화면을 보여주는 방법이다.

### 하나의 조건

값이 있을 때만 보여주고 싶다면 `&&`를 쓴다.

```tsx
{isLoading && <p>로딩 중...</p>}
```

`isLoading`이 `true`일 때만 렌더링된다.

### 두 가지 경우

둘 중 하나를 보여줘야 하면 삼항 연산자를 쓴다.

```tsx
{isLogin ? <p>환영합니다</p> : <p>로그인이 필요합니다</p>}
```

### 세 가지 이상

상태가 3개 이상이면 JSX 안에서 삼항 연산자를 계속 중첩하기보다, 함수를 따로 만드는 것이 읽기 쉽다.

```tsx
function renderContent() {
  if (status === 'loading') return <p>로딩 중...</p>
  if (status === 'error') return <p>에러 발생</p>
  if (status === 'empty') return <p>데이터 없음</p>

  return <StoreList />
}

return <section>{renderContent()}</section>
```

또는 객체 매핑 방식도 가능하다.

```tsx
const statusMessage = {
  loading: '로딩 중...',
  error: '에러 발생',
  empty: '데이터 없음',
  success: '완료'
}

return <p>{statusMessage[status]}</p>
```

## 5. Dynamic Segment와 Hook

Dynamic Segment는 URL 안에서 바뀌는 값을 의미한다.

예를 들어 이런 경로가 있다.

```tsx
path: '/movies/:movieId'
```

여기서 `:movieId`가 Dynamic Segment다.

실제 주소는 이렇게 된다.

```text
/movies/tt12345678
```

컴포넌트 안에서는 `useParams` hook으로 값을 꺼낸다.

```tsx
import { useParams } from 'react-router'

function MovieDetails() {
  const { movieId } = useParams()

  return <p>{movieId}</p>
}
```

Hook은 React 기능을 함수 컴포넌트 안에서 사용할 수 있게 해주는 함수다.

대표 Hook:

```text
useState: 상태 관리
useEffect: 컴포넌트 렌더링 이후 작업
useParams: URL 파라미터 읽기
useNavigate: 페이지 이동
```

Hook은 보통 `use`로 시작한다.

## 6. combine 미들웨어와 타입 추출

Zustand에서 `combine`은 초기 상태와 액션을 합쳐 store를 만들 때 쓰는 미들웨어다.

예시:

```ts
import { create } from 'zustand'
import { combine } from 'zustand/middleware'

export const useCountStore = create(
  combine(
    {
      count: 0
    },
    set => ({
      increase: () => set(state => ({ count: state.count + 1 })),
      decrease: () => set(state => ({ count: state.count - 1 }))
    })
  )
)
```

첫 번째 객체는 상태다.

```ts
{
  count: 0
}
```

두 번째 함수는 액션이다.

```ts
set => ({
  increase: () => set(...),
  decrease: () => set(...)
})
```

`combine`을 쓰면 Zustand가 상태 타입을 어느 정도 자동으로 추론해 준다.

store 타입이 필요할 때는 `ReturnType`으로 추출할 수 있다.

```ts
type CountStore = ReturnType<typeof useCountStore.getState>
```

이 타입에는 `count`, `increase`, `decrease`가 포함된다.

## 7. 계산한 상태

계산한 상태는 기존 데이터를 이용해서 새로 계산한 값이다.

예를 들어 stores 배열이 있을 때 운영 중인 매장 수를 계산할 수 있다.

```tsx
const activeStores = stores.filter(store => store.status === '운영중').length
```

이 값은 따로 state로 만들 필요가 없을 때가 많다. 원본인 `stores`가 바뀌면 다시 계산하면 되기 때문이다.

계산이 무겁거나 불필요한 재계산을 줄이고 싶으면 `useMemo`를 쓴다.

```tsx
const activeStores = useMemo(() => {
  return stores.filter(store => store.status === '운영중').length
}, [stores])
```

기준:

```text
원본 데이터: useState 또는 store에 저장
원본으로 계산 가능한 값: 변수 또는 useMemo
```

## 8. Storage 이해

브라우저 Storage는 데이터를 브라우저에 저장하는 기능이다.

대표적으로 `localStorage`와 `sessionStorage`가 있다.

```ts
localStorage.setItem('token', 'abc')
const token = localStorage.getItem('token')
localStorage.removeItem('token')
```

차이:

```text
localStorage: 브라우저를 껐다 켜도 유지
sessionStorage: 탭을 닫으면 사라짐
```

주의할 점은 Storage에는 문자열만 저장된다는 것이다.

객체를 저장하려면 `JSON.stringify`를 사용한다.

```ts
const user = { id: 1, name: 'Kim' }

localStorage.setItem('user', JSON.stringify(user))
```

다시 꺼낼 때는 `JSON.parse`를 쓴다.

```ts
const savedUser = localStorage.getItem('user')
const user = savedUser ? JSON.parse(savedUser) : null
```

Storage는 로그인 토큰, 테마, 최근 검색어 같은 값을 저장할 때 자주 쓴다.

## 9. List 렌더링

List 렌더링은 배열 데이터를 화면에 반복해서 출력하는 방식이다.

```tsx
const stores = [
  { id: '1', name: '강남점' },
  { id: '2', name: '홍대점' }
]

return (
  <ul>
    {stores.map(store => (
      <li key={store.id}>{store.name}</li>
    ))}
  </ul>
)
```

중요한 것은 `key`다.

```tsx
key={store.id}
```

React가 어떤 항목이 추가, 수정, 삭제됐는지 구분하기 위해 필요하다.

index를 key로 쓰는 것은 가능하지만, 목록 순서가 바뀌거나 삭제될 수 있다면 좋지 않다.

```tsx
// 가능하지만 추천하지 않음
{stores.map((store, index) => (
  <li key={index}>{store.name}</li>
))}
```

가능하면 데이터의 고유 id를 쓰는 것이 좋다.

## 10. 페이지 이동: NavLink와 Link

React Router에서 페이지 이동은 보통 `Link` 또는 `NavLink`를 쓴다.

### Link

단순히 페이지 이동만 필요하면 `Link`를 쓴다.

```tsx
import { Link } from 'react-router'

<Link to="/dashboard">대시보드</Link>
```

HTML의 `<a>`와 비슷하지만, React Router 안에서는 새로고침 없이 페이지가 바뀐다.

### NavLink

현재 페이지인지 active 상태를 알고 싶으면 `NavLink`를 쓴다.

```tsx
import { NavLink } from 'react-router'

<NavLink
  to="/dashboard"
  className={({ isActive }) => (isActive ? 'font-bold' : '')}>
  대시보드
</NavLink>
```

`isActive`가 `true`이면 현재 URL과 `to` 경로가 맞는 상태다.

### NavList 예시

메뉴가 여러 개라면 배열로 만든 뒤 list 렌더링한다.

```tsx
const navigations = [
  { to: '/dashboard', label: '대시보드' },
  { to: '/dashboard/stores', label: '매장 목록' },
  { to: '/dashboard/map', label: '매장 지도' }
]
```

```tsx
import { NavLink } from 'react-router'
import { twMerge } from 'tailwind-merge'

export default function Nav() {
  return (
    <nav>
      {navigations.map(navigation => (
        <NavLink
          key={navigation.to}
          to={navigation.to}
          end={navigation.to === '/dashboard'}
          className={({ isActive }) => {
            const base =
              'mb-1 flex h-[40px] w-full items-center rounded-md px-3 hover:bg-gray-200'

            return isActive
              ? twMerge(base, 'bg-red-200 font-bold hover:bg-red-300')
              : base
          }}>
          {navigation.label}
        </NavLink>
      ))}
    </nav>
  )
}
```

`end`는 정확히 해당 경로일 때만 active가 되도록 하는 옵션이다.

```tsx
end={navigation.to === '/dashboard'}
```

이렇게 하면 `/dashboard/stores`나 `/dashboard/map`에서 `/dashboard` 메뉴가 같이 active 되는 것을 막을 수 있다.

## 11. 한 줄 요약

```text
Generic: 타입을 나중에 넣는 문법
반응형 데이터: 값이 바뀌면 화면도 다시 그려지는 데이터
Props: 부모가 자식에게 전달하는 값
onClose: 자식에서 부모의 닫기 동작을 실행하기 위한 함수 props
조건부 렌더링: 조건에 따라 다른 UI를 보여주는 방식
Dynamic Segment: URL에서 바뀌는 값
Hook: React 기능을 함수 컴포넌트에서 쓰는 함수
combine: Zustand 상태와 액션을 합쳐 store를 만드는 미들웨어
계산한 상태: 원본 데이터로부터 계산한 값
Storage: 브라우저에 문자열 데이터를 저장하는 공간
List 렌더링: 배열을 map으로 반복 출력
Link: 단순 페이지 이동
NavLink: active 상태가 필요한 페이지 이동
```
