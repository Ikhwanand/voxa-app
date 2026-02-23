from fastapi import APIRouter, HTTPException
from sqlmodel import select
from app.api.deps import SessionDep, CurrentUser
from app.models.user import User, UserResponse, UserUpdate

router = APIRouter()


@router.get("/", response_model=list[UserResponse])
async def read_users(db: SessionDep, skip: int = 0, limit: int = 100):
    """
    Retrieve users.
    """
    statement = select(User).offset(skip).limit(limit)
    users = await db.execute(statement)
    return users.scalars().all()


@router.get("/{user_id}", response_model=UserResponse)
async def read_user_by_id(user_id: int, db: SessionDep):
    """
    Get a specific user by id.
    """
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this id does not exist in the system",
        )
    return user


@router.put("/me", response_model=UserResponse)
async def update_user_me(
    current_user: CurrentUser, user_in: UserUpdate, db: SessionDep
):
    """
    Update own user.
    """
    user_data = user_in.model_dump(exclude_unset=True)
    for key, value in user_data.items():
        setattr(current_user, key, value)

    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.delete("/me")
async def delete_user_me(current_user: CurrentUser, db: SessionDep):
    """
    Delete own user.
    """
    await db.delete(current_user)
    await db.commit()
    return {"message": "User deleted successfully"}
