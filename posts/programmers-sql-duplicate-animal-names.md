---
title: "[프로그래머스 SQL] 동명 동물 수 찾기 (MySQL)"
description: "프로그래머스 동명 동물 수 찾기 문제를 MySQL로 풀고 GROUP BY와 HAVING, WHERE와 HAVING의 차이, NULL 처리를 예제 데이터로 정리했습니다."
date: "2026-12-31"
category: "Study"
subcategory: "SQL"
tags: ["SQL","MySQL","프로그래머스","GROUP BY","HAVING","NULL"]
image: "assets/programmers-sql-duplicate-animal-names-cover.svg"
draft: false
aiGenerated: false
---
## 문제

동물 보호소에 들어온 동물의 정보가 `ANIMAL_INS` 테이블에 있습니다. 여기서 **두 번 이상 쓰인 이름**과 **그 이름이 쓰인 횟수**를 조회하는 문제입니다. ([프로그래머스 문제 링크](https://school.programmers.co.kr/learn/courses/30/lessons/59041))

조건은 세 가지입니다.

- 이름이 없는 동물은 집계에서 제외한다.
- 두 번 이상 쓰인 이름만 조회한다.
- 결과는 이름 순으로 정렬한다.

## 정답 쿼리

```sql
SELECT NAME, COUNT(*) AS COUNT
FROM ANIMAL_INS
WHERE NAME IS NOT NULL
GROUP BY NAME
HAVING COUNT(*) >= 2
ORDER BY NAME
```

이 쿼리를 말로 풀면 이렇습니다. "이름이 있는 동물만 골라 이름별로 묶고, 2마리 이상인 이름만 남겨 이름 순으로 보여 줘."

## 기본 문법 해설

### SELECT: 무엇을 보여 줄지 고른다

```sql
SELECT NAME, COUNT(*) AS COUNT
```

`SELECT` 뒤에는 결과로 보고 싶은 컬럼을 쉼표로 나열합니다. 여기서는 이름(`NAME`)과 개수(`COUNT(*)`) 두 개를 조회합니다.

`COUNT(*)`는 행의 개수를 세는 **집계 함수**입니다. 집계 함수는 여러 행을 받아 값 하나를 돌려주며, `SUM`, `AVG`, `MAX`, `MIN`도 여기에 속합니다.

`AS`는 컬럼에 **별칭**을 붙입니다. `AS COUNT`를 쓰면 결과의 컬럼 이름이 `COUNT(*)` 대신 `COUNT`로 나옵니다.

### FROM: 어느 테이블에서 가져올지 정한다

```sql
FROM ANIMAL_INS
```

데이터를 읽어 올 테이블을 지정합니다. 작성 순서는 `SELECT`가 먼저지만, 논리적으로는 `FROM`이 가장 먼저 처리됩니다.

### WHERE: 조건에 맞는 행만 남긴다

```sql
WHERE NAME IS NOT NULL
```

`WHERE`는 테이블의 행을 하나씩 검사해 조건이 참인 행만 남깁니다.

`NULL`은 0이나 빈 문자열이 아니라 **값이 없는 상태**입니다. 그래서 `=`이나 `!=`로 비교할 수 없고 전용 문법을 씁니다.

| 찾고 싶은 행 | 올바른 조건 | 잘못된 조건 |
| --- | --- | --- |
| 이름이 없는 행 | `NAME IS NULL` | `NAME = NULL` |
| 이름이 있는 행 | `NAME IS NOT NULL` | `NAME != NULL` |

잘못된 조건은 에러도 나지 않고 결과만 0건이 됩니다. `NULL`과 비교한 결과는 참도 거짓도 아닌 `NULL`이라서, `WHERE`를 통과하는 행이 없기 때문입니다.

### GROUP BY: 같은 값끼리 묶는다

```sql
GROUP BY NAME
```

`NAME` 값이 같은 행을 한 그룹으로 묶습니다. 이때부터 `COUNT(*)`는 전체 행이 아니라 **그룹마다** 행의 개수를 셉니다. 결과도 그룹당 한 줄씩 나옵니다.

### HAVING: 조건에 맞는 그룹만 남긴다

```sql
HAVING COUNT(*) >= 2
```

`HAVING`은 묶은 뒤의 **그룹**에 조건을 겁니다. "두 번 이상 쓰인 이름"은 그룹의 행 개수가 2 이상이라는 뜻이므로 `COUNT(*) >= 2`로 씁니다.

### ORDER BY: 결과를 정렬한다

```sql
ORDER BY NAME
```

지정한 컬럼을 기준으로 정렬합니다. 방향을 쓰지 않으면 오름차순(`ASC`)이고, 내림차순은 `ORDER BY NAME DESC`처럼 씁니다.

## 예제로 따라가는 실행 순서

SQL은 적힌 순서대로 처리되지 않습니다. 이 쿼리의 논리적인 처리 순서는 다음과 같습니다.

**FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY**

직접 만든 예제 데이터 8행으로 따라가 보겠습니다. 실제 테이블에는 컬럼이 더 있지만 필요한 것만 남겼습니다.

### 1. FROM: 테이블 전체를 읽는다 (8행)

| ANIMAL\_ID | ANIMAL\_TYPE | NAME |
| --- | --- | --- |
| A1 | Dog | Max |
| A2 | Cat | Coco |
| A3 | Cat | NULL |
| A4 | Dog | Coco |
| A5 | Dog | Bella |
| A6 | Cat | Max |
| A7 | Dog | NULL |
| A8 | Cat | Coco |

### 2. WHERE: 이름이 없는 행을 뺀다 (6행)

`NAME`이 `NULL`인 A3과 A7이 빠집니다.

### 3. GROUP BY: 이름별로 묶는다 (3그룹)

| NAME | 묶인 행 | COUNT(\*) |
| --- | --- | --- |
| Max | A1, A6 | 2 |
| Coco | A2, A4, A8 | 3 |
| Bella | A5 | 1 |

### 4. HAVING: 2 미만인 그룹을 뺀다 (2그룹)

`COUNT(*)`가 1인 Bella가 빠지고 Max와 Coco가 남습니다.

### 5. SELECT와 ORDER BY: 컬럼을 고르고 정렬한다

| NAME | COUNT |
| --- | --- |
| Coco | 3 |
| Max | 2 |

이름의 알파벳 순서대로 Coco가 먼저 나옵니다.

## 헷갈리기 쉬운 부분

### WHERE와 HAVING의 차이

| 구분 | WHERE | HAVING |
| --- | --- | --- |
| 거르는 대상 | 행 | 그룹 |
| 적용 시점 | 그룹으로 묶기 전 | 그룹으로 묶은 후 |
| 집계 함수 조건 | 사용할 수 없음 | 사용할 수 있음 |
| 이 문제의 조건 | `NAME IS NOT NULL` | `COUNT(*) >= 2` |

개수 조건을 `WHERE`에 쓰면 에러가 납니다. `WHERE`를 처리하는 시점에는 아직 그룹이 없어서 셀 대상이 정해지지 않았기 때문입니다.

```sql
-- 잘못된 쿼리
SELECT NAME, COUNT(*)
FROM ANIMAL_INS
WHERE COUNT(*) >= 2
GROUP BY NAME;

-- ERROR 1111 (HY000): Invalid use of group function
```

### NULL을 빼지 않으면 생기는 일

`GROUP BY`는 `NULL`끼리도 한 그룹으로 묶습니다. 위 예제에서 `WHERE`를 지우면 이름 없는 동물 2마리가 결과에 섞입니다.

| NAME | COUNT |
| --- | --- |
| NULL | 2 |
| Coco | 3 |
| Max | 2 |

### COUNT(\*)와 COUNT(컬럼)의 차이

| 표현 | 세는 것 | 예제 8행의 결과 |
| --- | --- | --- |
| `COUNT(*)` | 모든 행 | 8 |
| `COUNT(NAME)` | `NAME`이 `NULL`이 아닌 행 | 6 |
| `COUNT(DISTINCT NAME)` | `NULL`을 뺀 이름의 종류 | 3 |

정답 쿼리는 `WHERE`에서 `NULL`을 이미 뺐기 때문에 `COUNT(*)`와 `COUNT(NAME)`의 결과가 같습니다.

### 별칭을 쓸 수 있는 위치

MySQL에서는 `SELECT`에서 붙인 별칭을 `GROUP BY`, `HAVING`, `ORDER BY`에서 쓸 수 있고 `WHERE`에서는 쓸 수 없습니다. ([MySQL 공식 문서](https://dev.mysql.com/doc/refman/8.0/en/problems-with-alias.html))

```sql
SELECT NAME, COUNT(*) AS CNT
FROM ANIMAL_INS
WHERE NAME IS NOT NULL
GROUP BY NAME
HAVING CNT >= 2
ORDER BY NAME;
```

다만 `HAVING`에서 별칭을 허용하지 않는 DB도 있습니다. 정답 쿼리처럼 `HAVING COUNT(*) >= 2`로 쓰면 DB가 바뀌어도 안전합니다.

## 정리

- 행을 거를 때는 `WHERE`, 그룹을 거를 때는 `HAVING`을 쓴다.
- `NULL`은 `IS NULL`과 `IS NOT NULL`로 확인한다.
- “\~별로 몇 개”는 `GROUP BY`와 `COUNT`, “N개 이상인 것만”은 `HAVING`으로 푼다.

예제 결과와 에러 메시지는 MySQL 8.0 기준입니다.
