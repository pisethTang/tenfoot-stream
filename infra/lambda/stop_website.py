"""Stops the website. The alarm in limit.tf starts this when there are far too many requests."""

import os

import boto3

_lambda = boto3.client("lambda")


def handler(event, context):
    state = event["alarmData"]["state"]["value"]
    if state != "ALARM":
        print(f"Nothing to do for {state}")
        return

    # 0 requests at the same time: Lambda refuses every request, and refused requests cost nothing.
    _lambda.put_function_concurrency(FunctionName=os.environ["WEBSITE"], ReservedConcurrentExecutions=0)
    print(f"Stopped {os.environ['WEBSITE']}")
