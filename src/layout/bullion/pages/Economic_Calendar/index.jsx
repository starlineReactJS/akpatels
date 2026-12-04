import React from 'react'
import { PageTitle } from '../../../../components/ReUseComponent'
import { STATIC_URL } from '../../../../Config'

const Economic_Calendar = () => {
  return (
    <>
      <div className="main-cover mt-3">
        <div className="container">
          <PageTitle title="Economic Calendar" />
          <div className='mb-4'>
            <iframe title="Economic Calendar" width="100%" height="600" style={{ border: "none" }} src={STATIC_URL.ECONOMIC_CALENDAR} />
          </div>
        </div>
      </div>
    </>
  )
}

export default Economic_Calendar