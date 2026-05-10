import React from 'react'
import userImg from "../assets/unnamed.png"

export default function Profile(props) {
  // const noti = props.notification;
  return (
    <div className="header-wrapper">
      <div className="user-info-wrapper">
        <img className='user-profile-img' src={userImg} alt="" />
        <div className="user-profile-wrapper">
          <div className="user-greeting-wrapper">
            <h2 className='user-greeting'>Good Morning,</h2>
            <h1 className='user-name'>Martin Butler</h1>
          </div>
        </div>
      </div>
      <div className="relative inline-block">
        {props.elements}
      </div>
    </div>
  )
}
